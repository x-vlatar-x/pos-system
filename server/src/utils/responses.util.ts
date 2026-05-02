import { ApiResponse } from "src/interfaces/api-response.interface";

export const successResponse = <T>(data: T): ApiResponse<T> => {
    return {
        status: 'success',
        data: data
    }
}
  
export const errorResponse = (): ApiResponse<null> => {
    return {
        status: 'error',
        data: null,
    };
}