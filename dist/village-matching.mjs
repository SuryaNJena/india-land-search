import {normalize} from './core.mjs';

const scripts=[
  [/\p{Script=Oriya}/u,'oriya'],[/\p{Script=Devanagari}/u,'devanagari'],
  [/\p{Script=Bengali}/u,'bengali'],[/\p{Script=Gujarati}/u,'gujarati'],
  [/\p{Script=Gurmukhi}/u,'gurmukhi'],[/\p{Script=Tamil}/u,'tamil'],
  [/\p{Script=Telugu}/u,'telugu'],[/\p{Script=Kannada}/u,'kannada'],
  [/\p{Script=Malayalam}/u,'malayalam']
];

export const localityKey=value=>normalize(value).replace(/[^\p{L}\p{M}\p{N}]/gu,'');

// For Roman comparisons only, read the Odia flap as the directory's d/dh.
// Otherwise Sanscript can insert an extra vowel before the detached nukta.
export const odiaDirectoryText=value=>value.normalize('NFD').replace(/([ଡଢ])଼/gu,'$1');

export function villageSpelling(value,transliterator=globalThis.Sanscript) {
  const original=localityKey(value);
  const script=transliterator && scripts.find(([pattern])=>pattern.test(original));
  // Assamese ra and wa are outside the bundled Bengali transliteration table.
  const input=script?.[1]==='oriya'?odiaDirectoryText(original):
    script?.[1]==='bengali'?original.replaceAll('ৰ','র').replaceAll('ৱ','ব'):original;
  const roman=script?transliterator.t(input,script[1],'iso'):original;
  const latin=roman.normalize('NFD').replace(/\p{M}/gu,'');
  const folded=/^[a-z]+$/u.test(latin)?latin.replace(/m(?=[gkjtd])/gu,'n').replace(/w/gu,'v').replace(/a$/u,''):'';
  if(script?.[1]==='devanagari'){
    // Compare spellings such as Nagapur/Nagpur without dropping written long vowels.
    const compact=roman.replace(/([aāiīuūeēoō])([kgṅcjñṭḍṇtdnpbmyrlvśṣshḷ]h?)a(?=[kgṅcjñṭḍṇtdnpbmyrlvśṣshḷ])/gu,'$1$2');
    const alternate=compact.normalize('NFD').replace(/\p{M}/gu,'').replace(/m(?=[gkjtd])/gu,'n')
      .replace(/ay(?=[kgpt])/gu,'ai').replace(/a$/u,'');
    if(alternate!==folded && /^[a-z]+$/.test(alternate))return {original,folded,alternate};
  }
  return {original,folded};
}

function editDistance(a,b) {
  let previous=Array.from({length:b.length+1},(_,index)=>index);
  let next=new Array(b.length+1);
  for (let i=0;i<a.length;i++) {
    next[0]=i+1;
    for (let j=0;j<b.length;j++) next[j+1]=Math.min(previous[j]+Number(a[i]!==b[j]),previous[j+1]+1,next[j]+1);
    [previous,next]=[next,previous];
  }
  return previous[b.length];
}

export function villageSpellingScore(query,candidate) {
  const {original:a,folded:x}=query,{original:b,folded:y}=candidate;
  if (!a || !b) return Infinity;
  if (a===b) return 0;
  if (b.startsWith(a)) return 1;
  if (x && y && (x===y || x===candidate.alternate || y===query.alternate)) return 2;
  const [left,right]=x && y?[x,y]:[a,b];
  if (left.length<4 || right.length<4) return Infinity;
  const limit=Math.max(left.length,right.length)>=8?2:1;
  if (Math.abs(left.length-right.length)>limit) return Infinity;
  const distance=editDistance(left,right);
  return distance<=limit?3+distance:Infinity;
}
