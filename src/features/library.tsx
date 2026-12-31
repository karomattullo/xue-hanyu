import { useState } from 'react';
import { sb, unwrap } from '../lib/supabase';
import { useQuery } from '../lib/query';
import { useT, useTr } from '../lib/i18n';
import { useLevels } from './learn';
import { useParams, Link } from '../lib/router';
import { Badge, Card, Empty, ErrorBox, Loading, PageHeader, Select, Input } from '../components/ui';
import PdfViewer from './pdf-viewer';
import type { Row } from '../types';

export function LibraryPage() {
  const t=useT(), trAny=useTr(), levels=useLevels();
  const [level,setLevel]=useState(''), [query,setQuery]=useState('');
  const q=useQuery(['library',level],async()=>{
    let b=sb.from<Row[]>('library_items').select('*').eq('status','published').order('created_at',{ascending:false});
    if(level) b=b.eq('level_id',level);
    const items=await unwrap(b);
    const ids=items.map(x=>x.id);
    const assets=ids.length?await unwrap(sb.from<Row[]>('library_assets').select('item_id,storage_path').in('item_id',ids)):[];
    return {items,assets};
  });
  const list=(q.data?.items??[]).filter(x=>!query || [trAny(x.title_i18n),x.author,x.kind].join(' ').toLowerCase().includes(query.toLowerCase()));
  return <div className="space-y-5">
    <PageHeader title={t('nav.library')} sub={t('library.subtitle')} actions={<div className="flex gap-2"><Input aria-label={t('common.search')} placeholder={t('library.search')} value={query} onChange={e=>setQuery(e.target.value)}/><Select aria-label="HSK" value={level} onChange={e=>setLevel(e.target.value)}><option value="">{t('dict.allLevels')}</option>{levels.data?.map(l=><option key={l.id} value={l.id}>HSK {l.level}</option>)}</Select></div>}/>
    {q.loading?<Loading/>:q.error?<ErrorBox message={q.error}/>:!list.length?<Empty>{t('library.empty')}</Empty>:
    <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map(item=>{const asset=q.data!.assets.find(a=>a.item_id===item.id);return <Link key={item.id} to={'/app/library/'+item.id} className="block"><Card className="h-full transition hover:-translate-y-0.5 hover:shadow-lg"><div className="mb-3 grid aspect-[16/9] place-items-center rounded-xl bg-[#edf4ff] text-4xl text-royal">▤</div><h2 className="font-semibold text-royal">{trAny(item.title_i18n)}</h2><p className="mt-1 text-sm text-slate-500">{item.author||item.kind}</p><div className="mt-3 flex items-center justify-between"><Badge>{item.access_level==='premium'?'Premium':t('common.free')}</Badge><span className="text-sm font-semibold text-royal">{asset?'PDF':'Матн'} →</span></div></Card></Link>})}</div>}
  </div>;
}

export function LibraryReader() {
  const {id=''}=useParams(); const trAny=useTr(); const [chapter,setChapter]=useState(1);
  const q=useQuery([id],async()=>{
    const item=await unwrap(sb.from<Row>('library_items').select('*').eq('id',id).eq('status','published').maybeSingle());
    if(!item) return null;
    const [asset,texts]=await Promise.all([
      unwrap(sb.from<Row>('library_assets').select('storage_path').eq('item_id',id).maybeSingle()),
      unwrap(sb.from<Row[]>('library_texts').select('*').eq('item_id',id).order('chapter_no'))
    ]);
    const pdf=asset?.storage_path?await unwrap(sb.storage.signedUrl('library',asset.storage_path,3600)):null;
    return {item,asset,texts,pdf};
  });
  if(q.loading)return <Loading/>;
  if(q.error||!q.data)return <ErrorBox message={q.error??'Library item not found'}/>;
  const {item,texts,pdf}=q.data;
  const current=texts.find(x=>x.chapter_no===chapter)||texts[0];
  return <div className="space-y-4"><PageHeader title={trAny(item.title_i18n)} sub={item.author||''} />
    {pdf?<PdfViewer url={pdf} title={trAny(item.title_i18n)}/>:current?<Card><div className="mb-3 flex flex-wrap gap-2">{texts.map(x=><button key={x.id} onClick={()=>setChapter(x.chapter_no)} className={'rounded-full px-3 py-2 text-sm '+(x.chapter_no===(current.chapter_no)?'bg-royal text-white':'bg-mist text-royal')}>{x.title||x.chapter_no}</button>)}</div><h2 className="mb-4 text-lg font-semibold text-royal">{current.title}</h2><p className="hanzi text-2xl leading-[2.1]">{(current.tokens??[]).map((x:any)=>x.h).join('')}</p>{(current.tokens??[]).some((x:any)=>x.p) && <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-royal/70">{(current.tokens??[]).map((x:any)=>x.p).filter(Boolean).join(' ')}</p>}<p className="mt-4 whitespace-pre-wrap text-sm text-slate-600">{trAny(current.translation_i18n)}</p></Card>:<Empty>Барои ин китоб ҳоло мавод илова нашудааст.</Empty>}
  </div>;
}
