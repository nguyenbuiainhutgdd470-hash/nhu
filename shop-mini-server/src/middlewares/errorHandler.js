export function notFound(req, res) {
  res.status(404).json({
    message: `Không tìm thấy ${req.method} ${req.originalUrl}`
  });
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  let status;
  let message;

  switch (err.code) {
    case "ER_NO_REFERENCED_ROW_2":
      status = 400;
      message = "Dữ liệu tham chiếu không tồn tại (ví dụ: sai categoryId)";
      break;
    case "ER_ROW_IS_REFERENCED_2":
      status = 409;
      message = "Không xóa được vì dữ liệu đang được sử dụng (ví dụ: đã có đơn hàng)";
      break;
    case "ER_DUP_ENTRY":
      status = 409;
      message = "Dữ liệu bị trùng";
      break;
    default:
      status = err.status || 500;
      message = err.message;
  }

  if (status === 500) {
    console.error(err);
    message = "Lỗi máy chủ, vui lòng thử lại sau";
  }

  res.status(status).json({ message });
}
