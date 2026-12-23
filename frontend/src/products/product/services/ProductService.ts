import axios from "axios";
import type {
  Product,
  ProductCreateResponse,
  ProductDetailed,
  ProductPage,
  ProductCreateSubmission,
  ProductUpdateSubmission,
  CloudinaryUploadSignature,
} from "../types/Product";

interface UploadedProductImage {
  imageUrl: string;
  imagePublicId: string;
  upload: CloudinaryUploadSignature;
}

function getFailureMessage(error: unknown, fallback: string) {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? error.message;
  }

  return error instanceof Error ? error.message : fallback;
}

async function cleanupUploadedProductImage(upload: CloudinaryUploadSignature) {
  await axios.post<void>("/api/v1/products/image-upload-cleanup", {
    imagePublicId: upload.publicId,
    timestamp: upload.timestamp,
    signature: upload.signature,
  });
}

async function cleanupAfterFailure(
  upload: CloudinaryUploadSignature,
  operationError: unknown,
): Promise<never> {
  try {
    await cleanupUploadedProductImage(upload);
  } catch (cleanupError) {
    throw new Error(
      `${getFailureMessage(operationError, "The image operation failed.")} ` +
        `Automatic image cleanup also failed: ${getFailureMessage(cleanupError, "unknown cleanup error")}`,
      { cause: cleanupError },
    );
  }

  throw operationError;
}

async function uploadProductImage(image: File) {
  const signatureResponse = await axios.post<CloudinaryUploadSignature>(
    "/api/v1/products/image-upload-signature",
  );
  const upload = signatureResponse.data;

  const formData = new FormData();
  formData.append("file", image);
  formData.append("upload_preset", upload.uploadPreset);
  formData.append("public_id", upload.publicId);
  formData.append("api_key", upload.apiKey);
  formData.append("timestamp", upload.timestamp.toString());
  formData.append("signature", upload.signature);
  formData.append("overwrite", "false");

  try {
    const response = await axios.post<{
      secure_url?: string;
      public_id?: string;
    }>(
      "https://api.cloudinary.com/v1_1/" + upload.cloudName + "/image/upload",
      formData,
    );
    const imageUrl = response.data.secure_url;
    const imagePublicId = response.data.public_id;

    if (!imageUrl || imagePublicId !== upload.publicId) {
      throw new Error("Cloudinary returned invalid product image details.");
    }

    return { imageUrl, imagePublicId, upload } satisfies UploadedProductImage;
  } catch (error) {
    return cleanupAfterFailure(upload, error);
  }
}

export const ProductService = {
  // -> GET ENDPOINTS
  async getAllProductsByProductName(
    productName: string,
    page: number = 0,
    size: number = 10,
  ) {
    const response = await axios.get<ProductPage>(
      "/api/v1/products/productName",
      {
        params: {
          productName,
          page,
          size,
        },
      },
    );

    return response.data;
  },

  async getAllProducts() {
    const response = await axios.get<Product[]>("/api/v1/products");

    return response.data;
  },

  async getProductById(id: number) {
    const response = await axios.get<ProductDetailed>("/api/v1/products/" + id);

    return response.data;
  },

  // -> POST ENDPOINTS
  async createProduct(request: ProductCreateSubmission) {
    const { image, ...product } = request;
    const { upload, ...imageDetails } = await uploadProductImage(image);

    try {
      const response = await axios.post<ProductCreateResponse>(
        "/api/v1/products/create",
        {
          ...product,
          ...imageDetails,
        },
      );
      return response.data;
    } catch (error) {
      return cleanupAfterFailure(upload, error);
    }
  },

  // -> PATCH ENDPOINTS
  async updateProductById(id: number, request: ProductUpdateSubmission) {
    const { image, ...product } = request;
    let requestWithImage = product;
    let uploadedImage: UploadedProductImage | undefined;

    if (image) {
      uploadedImage = await uploadProductImage(image);
      requestWithImage = {
        ...product,
        imageUrl: uploadedImage.imageUrl,
        imagePublicId: uploadedImage.imagePublicId,
      };
    }

    try {
      const response = await axios.patch<ProductDetailed>(
        "/api/v1/products/" + id + "/update",
        requestWithImage,
      );
      return response.data;
    } catch (error) {
      if (uploadedImage) {
        return cleanupAfterFailure(uploadedImage.upload, error);
      }
      throw error;
    }
  },

  // -> DELETE ENDPOINTS
  async deleteProductById(id: number) {
    await axios.delete("/api/v1/products/" + id + "/delete");
  },

  async deleteAllProducts() {
    await axios.delete("/api/v1/products/delete-all");
  },
};
