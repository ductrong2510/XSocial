export const getNameFromFileName = (filename: string) => {
  const nameArr = filename.split('.')
  nameArr.pop()
  return nameArr.join('.')
}

export const getExtensionFromFileName = (filename: string) => {
  const nameArr = filename.split('.')
  return nameArr[nameArr.length - 1]
}

export const numberEnumArray = (en: any) => {
  return Object.values(en).filter((item) => typeof item === 'number')
}
