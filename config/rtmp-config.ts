export const RTMP_CONFIG = {
  SERVER_IP: "54.180.244.194", // 백엔드 MediaMTX 서버

  RTMP_PORT: 1935,
  HTTP_PORT: 8000,

  MEDIAMTX_CAMERA_ID: "test", // 백엔드에서 지정한 camera_id
  MEDIAMTX_USER: "user",
  MEDIAMTX_TOKEN:
    "eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMUpZMFlFWjBISDAzQzJGUkIyRDRHSEpYVyIsImlhdCI6MTc2NjM4MjE4MywibWVkaWFtdHhfcGVybWlzc2lvbnMiOlt7ImFjdGlvbiI6InB1Ymxpc2giLCJwYXRoIjoidGVzdCJ9XX0.vFsXcJxnr9Alvtu6VKm6Y5E-Yrbd62Efpe66_RxLHRm03jQaMIOD9qnwFYLSFw9wJLJfmOWduxRBCwHZmvL4c9vKK2ipVyXbRuTo207iaUFl__-LWGU063MlP7-DueHpWvoV6aOoqbWYLaCRPZ2XoTaAUy-P6QhpDrrCp2NwY8TU4J13f1vzgK94qV_fPryUk7uQGAqZeRlKeP6ww-hogZTwuOoPf3XtTdIb-tvH_NWZq5sQP2LC7J-XWd7ehl7qLToansS1Tcr8wdsDiSwY4Qd4rO7dR4U_kSwi7JwlKuGTA5R4J1FoCzjxst_RvwB-92UcSXRC9r5F-2ivlq9MFQ",

  getRtmpUrl: function (): string {
    return `rtmp://${this.SERVER_IP}:${this.RTMP_PORT}/`;
  },

  getStreamKey: function (): string {
    const streamName = this.MEDIAMTX_CAMERA_ID;
    if (this.MEDIAMTX_TOKEN) {
      return `${streamName}?user=${this.MEDIAMTX_USER}&pass=${this.MEDIAMTX_TOKEN}`;
    }
    return streamName;
  },
};
