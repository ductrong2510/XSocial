import * as yup from 'yup'

const emailRegex =
  /^[a-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[a-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.)+[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/

const passwordSchema = () => {
  return yup
    .string()
    .required('Mật khẩu là bắt buộc')
    .min(6, 'Độ dài tối thiểu là 6 ký tự')
    .max(50, 'Độ dài tối đa là 50 ký tự')
    .matches(/[a-z]/, 'Mật khẩu phải có ít nhất 1 chữ thường')
    .matches(/[A-Z]/, 'Mật khẩu phải có ít nhất 1 chữ in hoa')
    .matches(/[0-9]/, 'Mật khẩu phải có ít nhất 1 chữ số')
    .matches(/[^a-zA-Z0-9]/, 'Mật khẩu phải có ít nhất 1 ký tự đặc biệt')
}

const confirmPasswordSchema = (refField) => {
  return yup
    .string()
    .required('Nhập lại mật khẩu là bắt buộc')
    .oneOf([yup.ref(refField)], 'Nhập lại mật khẩu không khớp')
}

export const authSchema = yup.object({
  email: yup
    .string()
    .required('Email là bắt buộc')
    .matches(emailRegex, 'Email không đúng định dạng')
    .min(5, 'Độ dài tối thiểu là 5 ký tự'),
  name: yup.string().required('Tên không được bỏ trống'),
  password: passwordSchema(),
  confirm_password: confirmPasswordSchema('password')
})

export const updateProfileSchema = yup.object({
  name: yup.string(),
  date_of_birth: yup.date().max(new Date(), 'Không được chọn ngày trong tương lai'),
  bio: yup.string().max(200, 'Độ dài tối đa là 200 ký tự'),
  location: yup.string().trim().max(200, 'Độ dài tối đa là 200 ký tự'),
  website: yup.string().trim().max(200, 'Độ dài tối đa là 200 ký tự'),
  username: yup.string().trim()
})
