export type Decision='approve'|'sendBack'|'reject'
export type WorkflowRequest={id:string;type:string;amount?:number;step:number;route:string[];status:string;reason?:string}
export type AuditEvent={id:string;requestId:string;actor:string;action:string;reason?:string;at:string}
export const ROUTES:Record<string,string[]>={Travel:['macro','finance','cashier','accountant'],Purchase:['store','finance','cashier'],Vehicle:['driver','fah'],Leave:['fah'],Letter:['ea','ed'],Income:['iga','accountant'],IT:['it'],Event:['conf','finance','ed']}
export function routeFor(type:string,amount=0){const route=[...(ROUTES[type]||['ed'])];if(type==='Travel'&&amount>=50000&&route[0]==='macro')route[0]='research';return route}
export function nextStep(r:WorkflowRequest){return r.route[r.step+1]||null}
export function decide(r:WorkflowRequest,decision:Decision,reason='',actor='demo',at=new Date().toISOString()):{request:WorkflowRequest;audit:AuditEvent}{if((decision==='sendBack'||decision==='reject')&&!reason.trim())throw new Error('A reason is required');const done=decision==='approve'&&r.step>=r.route.length-1;const request={...r,step:decision==='approve'?r.step+1:r.step,status:decision==='reject'?'Rejected':decision==='sendBack'?'Sent back':done?'Done':'In progress',reason:decision==='approve'?undefined:reason};return {request,audit:{id:`${r.id}-${at}`,requestId:r.id,actor,action:decision,reason:reason||undefined,at}}}
export function delegatedTo(delegations:Record<string,{to:string;until:string}>,personId:string,now=new Date()){const d=delegations[personId];return d&&new Date(d.until)>=now?d.to:null}
export function undoDecision<T>(current:T,previous:T){return previous}
