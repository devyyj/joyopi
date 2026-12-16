import { TOC_KEY } from './toc-key';

/** 목차를 접어 둔 상태를 그리기 전에 <html>에 적용해 깜빡이지 않게 한다.
 *  페이지 안에 두면 클라이언트 이동 때 React가 <script>를 다시 그리며 경고하므로, 한 번만 그려지는 루트 레이아웃 <head>에 둔다. */
export function LectureTocScript() {
  return (
    <script
      dangerouslySetInnerHTML={{
        __html: `try{if(localStorage.getItem('${TOC_KEY}')==='closed')document.documentElement.dataset.lectureToc='closed'}catch(e){}`,
      }}
    />
  );
}
