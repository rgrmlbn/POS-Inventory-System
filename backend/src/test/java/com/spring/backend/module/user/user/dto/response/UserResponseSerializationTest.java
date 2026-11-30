package com.spring.backend.module.user.user.dto.response;

import org.junit.jupiter.api.Test;
import org.springframework.data.redis.serializer.GenericJackson2JsonRedisSerializer;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertInstanceOf;

class UserResponseSerializationTest {

    @Test
    void redisSerializerCanDeserializeCachedUserResponse() {
        GenericJackson2JsonRedisSerializer serializer =
                new GenericJackson2JsonRedisSerializer();
        UserResponse response = UserResponse.builder()
                .id(1L)
                .name("Taylor User")
                .email("taylor@example.com")
                .roles(Set.of("USER"))
                .permissions(Set.of("USER_READ"))
                .build();

        byte[] serialized = serializer.serialize(response);
        Object deserialized = serializer.deserialize(serialized);

        UserResponse cachedResponse = assertInstanceOf(UserResponse.class, deserialized);
        assertEquals(response.getId(), cachedResponse.getId());
        assertEquals(response.getName(), cachedResponse.getName());
        assertEquals(response.getEmail(), cachedResponse.getEmail());
        assertEquals(response.getRoles(), cachedResponse.getRoles());
        assertEquals(response.getPermissions(), cachedResponse.getPermissions());
    }
}
