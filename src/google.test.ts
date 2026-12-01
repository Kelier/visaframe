import {generatePhoto} from './google';
import {loadImage} from './photos';
import {SPECS} from './specs';

jest.mock('./photos',()=>({
  resizePhoto:jest.fn(()=>({toDataURL:()=> 'data:image/jpeg;base64,cGhvdG8='})),
  loadImage:jest.fn()
}));

describe('Google 浏览器生图请求',()=>{
  const originalFetch=globalThis.fetch;
  const image={} as HTMLImageElement;
  const request=()=>generatePhoto('test-key',image,SPECS[0],'正面均匀光照',new AbortController().signal);
  afterEach(()=>{globalThis.fetch=originalFetch;jest.clearAllMocks();});

  test('只发送 Google 跨域预检允许的请求头，并解码默认版本的图像响应',async()=>{
    const fetchMock=jest.fn().mockResolvedValue(Response.json({steps:[{type:'model_output',content:[{type:'image',mime_type:'image/png',data:'aW1hZ2U='}]}]}));
    globalThis.fetch=fetchMock;
    await request();
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url,options]=fetchMock.mock.calls[0];
    expect(url).toBe('https://generativelanguage.googleapis.com/v1beta/interactions');
    expect(options.headers).toEqual({'Content-Type':'application/json','x-goog-api-key':'test-key'});
    expect(loadImage).toHaveBeenCalledWith('data:image/png;base64,aW1hZ2U=');
  });

  test.each([true,false])('HTTP 400 的无效密钥返回明确的鉴权提示（数组封装 %s）',async(wrapped)=>{
    const failure={error:{details:[{reason:'API_KEY_INVALID'}]}};
    globalThis.fetch=jest.fn().mockResolvedValue(Response.json(wrapped?[failure]:failure,{status:400}));
    await expect(request()).rejects.toThrow('Google 密钥无效');
  });
  test('网络请求被浏览器拒绝时显示连接错误',async()=>{
    globalThis.fetch=jest.fn().mockRejectedValue(new TypeError('Failed to fetch'));
    await expect(request()).rejects.toThrow('浏览器未能连接 Google');
  });
});
