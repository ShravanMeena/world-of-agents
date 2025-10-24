import { request } from './client';

type OtpRequestBody = {
  fullname: string;
  email: string;
  phone: string; // 10 digits
  gender: 'Male' | 'Female' | 'Prefer not to say';
  platform: 'android' | 'ios';
  fcm?: string;
};

export async function requestOtp(body: OtpRequestBody) {
  return request('/noauth-api/v1/login/user/getotp', {
    method: 'POST',
    body,
  });
}

type OtpVerifyBody = OtpRequestBody & {
  otp: string;
  session_id: string;
};

export async function verifyOtp(body: OtpVerifyBody) {
  return request('/noauth-api/v1/login/user/verifyotp', {
    method: 'POST',
    body,
  });
}

