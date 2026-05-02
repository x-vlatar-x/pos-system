export interface IApiResponse<T> {
    status: 'success' | 'error'
    data: T | null
}