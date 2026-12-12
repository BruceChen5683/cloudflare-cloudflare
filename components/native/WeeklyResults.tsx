'use client';
import {useEffect,useState} from 'react';
export function WeeklyResults(){
  const [count,setCount]=useState<number|null>(null);
  useEffect(()=>{const stop=new AbortController();
    fetch('/api/_site/weekly-results',{signal:stop.signal}).then(async r=>{if(r.ok){const value=(await r.json()).count;if(Number.isSafeInteger(value)&&value>=0)setCount(value)}}).catch(()=>{});
    return ()=>stop.abort();
  },[]);
  return <p>近 7 天使用自备资料生成的结果：{count===null?'暂未取得统计':`${count} 次`}</p>;
}
