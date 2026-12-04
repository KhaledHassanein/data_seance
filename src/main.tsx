/** Mounts the browser-only application with a localized recovery message. */
import { Component, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';
import { translate } from './i18n';
import './ui/styles.css';
class Boundary extends Component<{children:ReactNode},{failed:boolean}> {
 state={failed:false};
 static getDerivedStateFromError(){return {failed:true};}
 render(){return this.state.failed?<main><h1>{translate('en','error.title')}</h1><p>{translate('en','error.body')}</p></main>:this.props.children;}
}
createRoot(document.getElementById('root')!).render(<Boundary><App/></Boundary>);
