import { message } from 'antd';

export function showToast(
  msg: string,
  type: 'success' | 'error' | 'warning' | 'info' = 'error',
) {
  message[type](msg);
}
