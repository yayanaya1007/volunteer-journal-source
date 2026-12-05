// Give only the trip-purpose cell its own paragraph style before the app copies each day.
export function prepareTripPurpose(section, header, alignment) {
  const hp = 'http://www.hancom.co.kr/hwpml/2011/paragraph';
  const hh = 'http://www.hancom.co.kr/hwpml/2011/head';
  const marker = Array.from(section.getElementsByTagNameNS(hp, 't'))
    .find(text => text.textContent === '{{tripPurpose}}');
  const paragraph = marker?.parentElement?.parentElement;
  const styles = Array.from(header.getElementsByTagNameNS(hh, 'paraPr'));
  const original = styles.find(style => style.getAttribute('id') === paragraph?.getAttribute('paraPrIDRef'));
  if (!original || paragraph?.localName !== 'p' || paragraph.parentElement?.localName !== 'subList') {
    throw new Error('출장목적 칸의 문단 양식을 찾지 못했습니다.');
  }

  const style = original.cloneNode(true);
  const id = String(Math.max(...styles.map(item => Number(item.getAttribute('id')))) + 1);
  style.setAttribute('id', id);
  if (alignment) style.getElementsByTagNameNS(hh, 'align')[0].setAttribute('horizontal', alignment);
  const breaks = style.getElementsByTagNameNS(hh, 'breakSetting')[0];
  breaks.setAttribute('lineWrap', 'BREAK');
  breaks.setAttribute('breakNonLatinWord', 'BREAK_WORD');
  breaks.setAttribute('breakLatinWord', 'BREAK_WORD');
  original.parentElement.appendChild(style);
  original.parentElement.setAttribute('itemCnt', String(original.parentElement.getElementsByTagNameNS(hh, 'paraPr').length));
  paragraph.setAttribute('paraPrIDRef', id);
  paragraph.parentElement.setAttribute('lineWrap', 'BREAK');
}
