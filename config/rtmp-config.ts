/**
 * RTMP 스트리밍 서버 설정
 *
 * 네트워크 환경이 바뀌면 SERVER_IP만 수정하면 됩니다.
 * MediaMTX 사용 시 USE_MEDIAMTX를 true로 설정하세요.
 */

export const RTMP_CONFIG = {
  // 서버 IP 주소
  SERVER_IP: "54.180.244.194", // 백엔드 MediaMTX 서버

  // 포트 설정
  RTMP_PORT: 1935,
  HTTP_PORT: 8000,

  // 기존 node-media-server 스트림 키
  STREAM_KEY: "myStream",

  // MediaMTX 설정
  USE_MEDIAMTX: true, // true: MediaMTX 사용, false: node-media-server 사용
  MEDIAMTX_CAMERA_ID: "test", // 백엔드에서 지정한 camera_id
  MEDIAMTX_USER: "user", // 백엔드 사용자
  MEDIAMTX_TOKEN: "", // token 넣기

  /**
   * 라이브러리용 Base URL (경로 및 쿼리 제거)
   * 결과: rtmp://54.180.244.194:1935
   */
  getLibRtmpUrl: function (): string {
    return `rtmp://${this.SERVER_IP}:${this.RTMP_PORT}`;
  },

  /**
   * 라이브러리용 Stream Key (경로 + 인증 쿼리 포함)
   * 결과: test?user=user&pass=eyJ...
   */
  getLibStreamKey: function (): string {
    if (this.USE_MEDIAMTX) {
      const streamName = this.MEDIAMTX_CAMERA_ID;
      if (this.MEDIAMTX_TOKEN) {
        return `${streamName}?user=${this.MEDIAMTX_USER}&pass=${this.MEDIAMTX_TOKEN}`;
      }
      return streamName;
    } else {
      return "live/" + this.STREAM_KEY; // Node-Media-Server 등의 경우
    }
  },
};
