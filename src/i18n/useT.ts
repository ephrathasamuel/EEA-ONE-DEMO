import {useDemo} from '../state/store'
import en from './en'
import am from './am'
export function useT(){const {state}=useDemo();const dict=state.lang==='am'?am:en;return (key:keyof typeof en)=>dict[key]}
