import axios from "axios";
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
  async sendSms() {
    const token = await this.getToken();
    const formData = new FormData();
    const {} = axios.post(this.sendSmsUrl);
  }
}
