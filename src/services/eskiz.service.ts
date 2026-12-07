import axios from "axios";
import type { ISmsPayload } from "../types/sms.payload.type";
export class EskizService {
  private token_url = process.env.ESKIZ_URL + "/auth/login";
  private sendSmsUrl = process.env.ESKIZ_URL + "/message/sms/send";
  private eskizEmail = process.env.ESKIZ_EMAIL;
  private eskizSecretKey = process.env.ESKIZ_SECRET_KEY;
  constructor() {}
  async getToken() {
    const formData = new FormData();
    formData.append("email", this.eskizEmail);
    formData.append("password", this.eskizSecretKey);
    const { data } = await axios.post(this.token_url, formData);
    return data.data.token;
  }
  async sendSms(payload: ISmsPayload) {
    const token = await this.getToken();
    const formData = new FormData();
    formData.append("mobile_phone", payload.mobile_phone);
    formData.append("message", payload.message);
    formData.append("from", payload.from);

    const { data } = await axios.post(this.sendSmsUrl, formData, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    console.log(data);
  }
}
