/** Interactive SVG provenance plus a text list provide matching visual and accessible trails. */
import type { DisplayModel } from './Explorer';
import { translate, type Locale } from '../i18n';
interface Props {locale:Locale;graph:DisplayModel['graph'];onChoose:(kind:string)=>void;}
/** Renders the engine's ancestry graph; node positions are supplied by the domain view model. */
export function GhostGraph({locale,graph,onChoose}:Props) {
 const t=(key:string)=>translate(locale,key);
 return <><div className="graph-viewport"><svg viewBox={`0 0 ${graph.width} ${graph.height}`} role="img" aria-label={t('graph.label')}>
  <defs><radialGradient id="orb"><stop offset="0%" stopColor="var(--spectral)" stopOpacity=".18"/><stop offset="100%" stopColor="var(--spectral)" stopOpacity="0"/></radialGradient></defs>
  <circle cx={graph.width/2} cy={graph.height/2} r="150" fill="url(#orb)"/><circle className="orbit" cx={graph.width/2} cy={graph.height/2} r="110"/><circle className="orbit outer" cx={graph.width/2} cy={graph.height/2} r="140"/>
  {graph.edges.map(edge=>{const source=graph.nodes.find(n=>n.id===edge.from);const target=graph.nodes.find(n=>n.id===edge.to);return source&&target?<path key={`${edge.from}-${edge.to}`} className="trail" d={`M${source.x} ${source.y} C${source.x+95} ${source.y},${target.x-95} ${target.y},${target.x} ${target.y}`}/>:null;})}
  {graph.nodes.map(node=><g key={node.id} className={node.observed?'node observed':'node derived'} transform={`translate(${node.x} ${node.y})`}><circle r={node.observed?20:25}/><text y="6" textAnchor="middle" aria-hidden="true">{node.observed?'◇':'✦'}</text><foreignObject x="-96" y="30" width="192" height="70"><div className="node-label">{node.observed?<span>{t(`kind.${node.kind}`)}</span>:<button onClick={()=>onChoose(node.kind)}>{t(`kind.${node.kind}`)}</button>}</div></foreignObject></g>)}
 </svg></div><details className="trail-list"><summary>{t('graph.label')}</summary><ul>{graph.nodes.map(node=><li key={node.id}><span>{t(node.observed?'graph.observed':'graph.derived')}</span> · {t(`kind.${node.kind}`)}</li>)}</ul></details></>;
}
