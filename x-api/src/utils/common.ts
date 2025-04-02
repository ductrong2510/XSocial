export const getNameFromFileName = (filename: string) => {
  const nameArr = filename.split('.')
  nameArr.pop()
  return nameArr.join('.')
}

export const getExtensionFromFileName = (filename: string) => {
  const nameArr = filename.split('.')
  return nameArr[nameArr.length - 1]
}
