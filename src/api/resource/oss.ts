import request from '@/utils/http'
/**添加保存方法 */
export function fetchPostUploadData(
  data: FormData,
  headers: Record<string, string>,
  onProgress?: (evt: any) => void
) {
  return request.post<Api.OssManage.OssResultFile>({
    url: '/bedrock-resource/oss/upload-file',
    data,
    headers,
    onUploadProgress: (evt) => {
      if (evt.total && onProgress) {
        onProgress({ ...evt, percent: evt.total > 0 ? (evt.loaded / evt.total) * 100 : 0 })
      }
    }
  })
}
