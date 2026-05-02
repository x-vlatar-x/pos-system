import type { IApiResponse } from "../interfaces/IApiResponce";

export const successResponse = <T>(data: T): IApiResponse<T> => {
    return {
        status: 'success',
        data: data
    }
}
  
export const errorResponse = (): IApiResponse<null> => {
    return {
        status: 'error',
        data: null,
    };
}