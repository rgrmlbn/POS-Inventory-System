# Backend caching with Redis

This guide explains how caching works in this Spring Boot backend, how the current Redis setup is configured, how to add caching to a service method, how to keep cached data correct after writes, and how to verify cache hits using Docker Desktop.

## 1. What caching does

Without a cache, a request for a list typically follows this path every time:

```text
HTTP request -> controller -> service -> repository -> database
```

With `@Cacheable`, Spring checks Redis before it runs the service method:

```text
HTTP request -> controller -> Spring cache proxy -> Redis
                                               |         |
                                      cache hit         cache miss
                                         |                  |
                                  return saved value    service -> repository -> database
                                                            |
                                                    save result in Redis
```

The first call for a cache key is normally a **cache miss**. Spring runs the method, gets the result from the database, and stores the result in Redis. A later call with the same cache name and key is a **cache hit**; Spring returns the Redis value without running the method body, so the repository query is skipped.

Redis stores a copy of the method result. It does not keep a live connection to the database entity or automatically notice database changes. The application must evict or update affected cache entries when data changes.

## 2. How this repository connects Spring Cache to Redis

The relevant files are:

- `src/main/java/com/spring/backend/BackendApplication.java` enables Spring caching with `@EnableCaching`.
- `src/main/java/com/spring/backend/module/config/CacheConfig.java` configures the Redis cache value serializer and entry TTL.
- `src/main/resources/application-dev.properties` configures Redis at `localhost:6379` for a backend running on the host.
- `src/main/resources/application-docker.properties` configures Redis at `redis:6379` for the backend container. `redis` is the Compose service name, reachable by other containers on the Compose network.
- `docker-compose.yml` starts the Redis service as container `default_redis` and persists its data in the `redis_data` volume.

The Docker profile uses these important properties:

```properties
spring.data.redis.host=redis
spring.data.redis.port=6379
spring.cache.type=redis
spring.cache.redis.time-to-live=5m
logging.level.org.springframework.cache.interceptor.CacheAspectSupport=TRACE
```

`CacheConfig` provides a custom `RedisCacheConfiguration`. It sets the cache TTL from `app.cache.ttl-minutes`, whose default is 5 minutes, and uses `GenericJackson2JsonRedisSerializer` to store cache values as JSON. Because this custom configuration sets the TTL, use `app.cache.ttl-minutes` when changing the TTL for this configuration. The `spring.cache.redis.time-to-live` property is also present in the profile, but the custom configuration supplies its own TTL.

The application also uses Redis for rate limiting through `RedisConfig`. Cache entries and rate-limit data can therefore share the Redis database. Avoid `FLUSHDB` when clearing a cache: it deletes all keys in the selected Redis database, not just Spring Cache entries.

## 3. Add `@Cacheable` to a service method

Put cache annotations on public service methods. The controller should continue to call the service, and the service should continue to own the repository call and business logic.

For the category list, the current implementation is:

```java
@Override
@Transactional(readOnly = true)
@Cacheable(cacheNames = "categoryAll")
public List<CategoryResponse> getAllCategories() {
    return categoryRepository.findAll().stream()
            .map(categoryMapper::toResponse)
            .collect(Collectors.toCollection(ArrayList::new));
}
```

`cacheNames` (also available as `value`) names the cache. A cache name is required. `@Cacheable` without a cache name is incomplete and can fail when Spring tries to run the method.

The method has no arguments, so Spring uses one default key for every call. With Redis this key is normally displayed like:

```text
categoryAll::SimpleKey []
```

The Redis key is made from the cache name and the method key. Separate cache names keep different result types or operations in separate namespaces. For example, `categoryAll` is different from `category`.

For a lookup that takes an ID, use that ID as the key:

```java
@Cacheable(cacheNames = "category", key = "#id")
public CategoryResponse getCategoryById(Long id) {
    // Load and map the category when there is a cache miss.
}
```

For `id = 42`, the key is conceptually:

```text
category::42
```

For a method with multiple arguments, choose a key that represents all inputs that can change the result. For example:

```java
@Cacheable(cacheNames = "categorySearch", key = "#categoryName + ':' + #page + ':' + #size")
public Page<CategoryResponse> searchCategories(String categoryName, int page, int size) {
    // Search and map the page.
}
```

If the result depends on the current user, tenant, locale, or permissions, include that context in the key or do not share that result in a global cache. Otherwise one caller could receive data cached for another caller.

## 4. Why the cached list uses `ArrayList`

The Redis cache uses `GenericJackson2JsonRedisSerializer`, which stores type information so that cached values can be reconstructed. Java's `Stream.toList()` returns an unmodifiable list implementation. Some such list implementations do not provide the collection type information this serializer expects when it reads a value back as `Object`.

That can produce an error on the second request similar to:

```text
Unexpected token (START_OBJECT), expected VALUE_STRING: need String, Number or Boolean value that contains type id
```

The first request may succeed because it computes and returns the list without reading it from Redis. The second request tries to deserialize the cached value and fails. For cached collections using this serializer, collect into an explicit `ArrayList`:

```java
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

return repository.findAll().stream()
        .map(mapper::toResponse)
        .collect(Collectors.toCollection(ArrayList::new));
```

The product list and category list cached in this repository use this form. This issue concerns serialization and deserialization of the cached return value; deleting an old Redis key only removes the old value. The application must also write new values in a format the configured serializer can read.

## 5. Keep caches correct after creating, updating, or deleting data

`@Cacheable` returns the cached value until it expires or the application evicts or updates it. It does not know that a repository write changed the result.

Use `@CacheEvict` after a write that makes cached data stale:

```java
@Transactional
@CacheEvict(cacheNames = "categoryAll", allEntries = true)
public CategoryResponse createCategory(CategoryCreateRequest request) {
    // Save category and return its response.
}
```

`allEntries = true` removes every entry in that named cache. It is appropriate for a list cache because creating one row changes the list result. For an ID cache, evict just the changed ID when possible:

```java
@Transactional
@CacheEvict(cacheNames = "category", key = "#id")
public void deleteCategoryById(Long id) {
    // Delete category.
}
```

Use `@CachePut` when the write method returns the newly updated value and that return value should replace the entry immediately. Unlike `@Cacheable`, `@CachePut` always runs the method:

```java
@Transactional
@Caching(
        put = @CachePut(cacheNames = "category", key = "#id"),
        evict = @CacheEvict(cacheNames = "categoryAll", allEntries = true)
)
public CategoryResponse updateCategoryById(Long id, CategoryUpdateRequest request) {
    // Save and return the updated category response.
}
```

`@Caching` groups multiple cache operations on one method. Use it when one write must update an individual record cache and clear one or more list/search caches.

### Important current product-cache detail

`ProductServiceImpl.getAllProducts()` uses the `productAll` cache. Check that product creation, update, deletion, and delete-all operations evict `productAll`; otherwise `/api/v1/products` can keep returning an old list until its TTL expires. The current product service has eviction annotations for other product/inventory cache names, so do not assume those automatically clear `productAll`.

For example, after a product write, add an eviction for the list cache:

```java
@CacheEvict(cacheNames = "productAll", allEntries = true)
```

If a write also affects other cached lookups, evict those caches in the same operation, using `@Caching` as shown above. Keep the cache names on reads and writes exactly matched; `product` and `productAll` are different caches.

The category service already evicts `categoryAll` when categories are created, updated, or deleted. It also caches single-category reads under `category` and updates that entry with `@CachePut` on category update.

## 6. Cache proxy behavior to know

Spring applies `@Cacheable` through a proxy around the service bean. Call the method through the injected service bean, as a controller normally does. A method calling another `@Cacheable` method on `this` (self-invocation) bypasses the proxy, so the inner method's cache annotation may not run.

Keep the cacheable method public and on a Spring-managed service. Do not call the repository directly from the controller to test caching; use the API route that calls the service.

## 7. Start Redis and the backend with Docker Compose

The Compose file is in the repository root, one directory above `backend/`. In Docker Desktop, make sure the Compose app is running and that these containers are running:

```text
default_redis
default_backend
```

The backend's Docker profile points to Redis at host `redis`, port `6379`. This is the Compose service DNS name. Do not change the Docker profile to `localhost`: inside the backend container, `localhost` means the backend container itself, not the Redis container.

If you changed backend Java code and the backend runs in Docker, rebuild and start the backend service from the repository root in PowerShell:

```powershell
docker compose up -d --build backend
```

Restarting Redis does not rebuild or reload backend Java code. If the backend is running from IntelliJ on the host, stop and start the Spring Boot application instead; its dev profile points to Redis on `localhost:6379`.

## 8. Verify that a request hits the cache

Use an authenticated request because the category and product GET endpoints require read permissions (`CATEGORY_READ` or `PRODUCT_READ`). For example, in Postman or another API client:

```http
GET http://localhost/api/v1/products
Authorization: Bearer <access-token>
```

The Compose file publishes the frontend on port 80 and does not publish the backend's port 8080 directly. The frontend's Nginx configuration forwards `/api/` requests to the backend container. Therefore, when the full Compose app is running, use `http://localhost/api/...`. If Spring Boot is instead running directly from IntelliJ on the host, use `http://localhost:8080/api/...`.

Use the matching endpoint and permission if testing categories:

```http
GET http://localhost/api/v1/categories
Authorization: Bearer <access-token>
```

With the `docker` or `dev` profile, this project enables Hibernate SQL output and Spring cache TRACE logs. Open Docker Desktop's **Containers** view, select `default_backend`, and open its **Logs** tab to see backend logs. Docker Desktop exposes the container logs from its container details view.

Test in this order:

1. Clear only the test cache key as described in the next section, or use a cache name/key that has never been called.
2. Send the GET request once. Expect a cache miss and a category/product SQL `SELECT` in backend logs.
3. Send the identical GET request again before the TTL expires. Expect a cache hit in Spring cache logs and no corresponding category/product `SELECT` from the repository method.
4. Change the method inputs, if any. A different key is a different cache entry and may cause another database query.
5. Create, update, or delete a record and verify that the affected list is evicted. The next list request should miss, query the database, and refill the cache.

An HTTP 200 response by itself does not prove a cache hit. Check the Spring cache trace and database SQL logs together. Depending on the Spring version, cache logs may say that a value was found or that the method is being skipped because a cache entry was found.

## 9. Inspect and clear one cache using Docker Desktop

The Redis container is named `default_redis`. In Docker Desktop:

1. Open **Containers**.
2. Select the running **`default_redis`** container.
3. Open its **Exec** tab (or the terminal/exec view shown for that container).
4. The prompt is already inside the Redis container. Run Redis commands there. Do not type `docker exec` inside this prompt; the Docker CLI is on your computer, not inside the Redis container.
5. List product-list keys:

   ```sh
   redis-cli --scan --pattern 'productAll::*'
   ```

6. Copy the exact key printed, then delete that one key. For example:

   ```sh
   redis-cli DEL 'productAll::SimpleKey []'
   ```

   Replace the example with the exact key from step 5. Redis should print `(integer) 1` if it deleted one key and `(integer) 0` if the key no longer existed.

7. List category-list keys in the same way:

   ```sh
   redis-cli --scan --pattern 'categoryAll::*'
   ```

8. Delete only the exact category key printed if you need a fresh category cache miss.

An alternative is to open a Redis prompt with `redis-cli` in the Exec terminal, then run Redis commands such as `SCAN 0 MATCH 'productAll::*' COUNT 100` and `DEL 'productAll::SimpleKey []'`. Exit the Redis prompt with `exit`.

Do not use `FLUSHDB` for routine testing. It deletes unrelated Redis entries too, potentially including rate-limit state.

## 10. Common problems

| Symptom | Likely cause | What to check |
| --- | --- | --- |
| First request succeeds; second request returns a JSON type-ID/serialization 500 | Redis value cannot be deserialized by the configured serializer | Ensure the cached collection uses `ArrayList` collection as above; clear the stale key and retry. Check backend logs for the full serializer exception. |
| Same SQL `SELECT` appears on every request | Cache was not applied, the cache name/key changes between calls, the request bypasses the Spring service proxy, or the cache backend is not Redis | Check `@Cacheable`, active profile, TRACE logs, and that the API calls the Spring-managed service. |
| Response is stale after a write | The write method did not evict or update the cache that contains the response | Match the exact cache name and evict all list entries or the affected key. |
| Redis key scan returns no result | Wrong cache name, different Redis DB/host, key already expired, or endpoint did not cache successfully | Check the active profile and backend logs. The default TTL is five minutes. |
| Backend container cannot connect to Redis | Docker profile points to the wrong host/port or Redis container is stopped | In Docker use `redis:6379`; in a host-run dev app use `localhost:6379`. |
| Changing Java code has no effect in Docker | Backend image/container still runs the previously built application | Run `docker compose up -d --build backend` from the repository root. |

## 11. Cache annotation quick reference

```java
// Return cached value when present; run method and store result on a miss.
@Cacheable(cacheNames = "productAll")

// Always run method; store its returned value under this key.
@CachePut(cacheNames = "product", key = "#id")

// Evict one key after method succeeds.
@CacheEvict(cacheNames = "product", key = "#id")

// Evict every key in this cache after method succeeds.
@CacheEvict(cacheNames = "productAll", allEntries = true)

// Combine cache updates/evictions on a single method.
@Caching(
    put = @CachePut(cacheNames = "product", key = "#id"),
    evict = @CacheEvict(cacheNames = "productAll", allEntries = true)
)
```

The key rules are:

- Every cached method must specify a cache name.
- Calls with the same cache name and key share one entry.
- Use an explicit key for ID-based methods, such as `key = "#id"`.
- Keep cache names consistent across `@Cacheable`, `@CachePut`, and `@CacheEvict`.
- Evict caches affected by writes so stale data does not persist until TTL expiry.
- Use a serializable return shape compatible with the configured Redis serializer.
