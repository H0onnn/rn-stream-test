/**
 * RTMP 스트리밍 서버 설정
 *
 * 네트워크 환경이 바뀌면 SERVER_IP만 수정하면 됩니다.
 */

export const RTMP_CONFIG = {
  // 서버 IP 주소 (PC의 로컬 IP)
  SERVER_IP: '192.168.45.176',

  // 포트 설정
  RTMP_PORT: 1935,
  HTTP_PORT: 8000,

  // 스트림 키
  STREAM_KEY: 'myStream',

  /**
   * RTMP 스트리밍 URL 반환
   * @returns rtmp://192.168.45.176:1935/live
   */
  getRtmpUrl: function(): string {
    return `rtmp://${this.SERVER_IP}:${this.RTMP_PORT}/live`;
  },

  /**
   * HTTP-FLV 재생 URL 반환
   * @param key 스트림 키
   * @returns http://192.168.45.176:8000/live/myStream.flv
   */
  getHttpFlvUrl: function(key: string): string {
    return `http://${this.SERVER_IP}:${this.HTTP_PORT}/live/${key}.flv`;
  },

  /**
   * 전체 RTMP URL (스트림 키 포함) 반환
   * @returns rtmp://192.168.45.176:1935/live/myStream
   */
  getFullRtmpUrl: function(): string {
    return `${this.getRtmpUrl()}/${this.STREAM_KEY}`;
  }
};
