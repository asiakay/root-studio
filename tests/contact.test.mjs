import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {onRequestPost} from '../functions/api/contact.js';

test('contact API regression suite using actual handler and isolated SQLite', async t => {
 const db=new DatabaseSync(':memory:');
 for(const file of ['0001_create_contact_submissions.sql','0002_add_contact_type.sql']) db.exec(readFileSync(new URL('../migrations/'+file,import.meta.url),'utf8'));
 const DB={prepare(sql){return {bind(...args){return {async run(){return db.prepare(sql).run(...args)}}}}}};
 const valid={name:'QCF synthetic',email:'test@example.invalid',message:'Synthetic test only',contact_type:'research'};
 const count=()=>db.prepare('SELECT COUNT(*) AS n FROM contact_submissions').get().n;
 const calls=[]; let status=200;
 const original=globalThis.fetch;
 globalThis.fetch=async(url,options)=>{calls.push(JSON.parse(options.body));return new Response(null,{status})};
 const invoke=(body,env={DB,RESEND_API_KEY:'synthetic-not-a-secret'})=>onRequestPost({request:new Request('https://example.invalid/api/contact',{method:'POST',body:JSON.stringify(body)}),env});
 try {
 for(const type of ['research','consulting']) await t.test(type,async()=>{const r=await invoke({...valid,contact_type:type});assert.equal(r.status,200);const row=db.prepare('SELECT * FROM contact_submissions ORDER BY id DESC LIMIT 1').get();assert.equal(row.project_type,type);assert.equal(row.contact_type,type);assert.deepEqual(calls.at(-1).to,[type==='research'?'research@asiagrady.com':'sprints@asiagrady.com']);});
 for(const [name,body] of Object.entries({null:null,array:[],badName:{...valid,name:12},badEmail:{...valid,email:'bad'},emptyMessage:{...valid,message:''},badType:{...valid,contact_type:'other'},oversize:{...valid,message:'x'.repeat(10001)}})) await t.test(name,async()=>{const n=count();assert.equal((await invoke(body)).status,400);assert.equal(count(),n)});
 await t.test('honeypot',async()=>{const n=count();assert.equal((await invoke({...valid,website:'spam'})).status,200);assert.equal(count(),n)});
 await t.test('provider failure retains inquiry',async()=>{status=503;const n=count();assert.equal((await invoke(valid)).status,200);assert.equal(count(),n+1)});
 await t.test('missing key retains inquiry',async()=>{const n=count();assert.equal((await invoke(valid,{DB})).status,200);assert.equal(count(),n+1)});
 await t.test('database failure',async()=>{assert.equal((await invoke(valid,{DB:{prepare(){throw Error('synthetic failure')}}})).status,500)});
 } finally {globalThis.fetch=original;db.close()}
});
