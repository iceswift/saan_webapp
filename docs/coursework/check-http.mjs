// Actual built Server Actions and session-backed pages against a new local DB.
// No static action IDs, fabricated identity wrapper or production data.
import assert from 'node:assert/strict';
import { spawn, spawnSync, execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
import { PrismaClient } from '@prisma/client';

// Keep Thai copy assertions explicit while testing the default separately.
const inThai = cookie => cookie + '; saan_customer_locale=th';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const stamp = new Date().toISOString().replaceAll(/[:.]/g, '-');
const scratch = path.join(root, 'storage/tests/coursework-http');
mkdirSync(scratch, { recursive: true });
const directory = mkdtempSync(path.join(scratch, stamp + '-'));
const database = path.join(directory, 'money-test.db');
assert.ok(!existsSync(database), 'Never reuse app or previous test data');
writeFileSync(database, ''); // SQLite engine requires an existing file on this host.
process.env.DATABASE_URL = `file:${database.replaceAll('\\', '/')}`;
const adminFixturePhone = '0800000008';
const phones = ['0800000002','0800000003','0800000006','0800000007'];
const env = { ...process.env, DATABASE_URL: process.env.DATABASE_URL,
  APP_ENV: 'staging', STAGING_TEST_MODE: 'true', STAGING_TEST_PHONES: [...phones, adminFixturePhone].join(','),
  PAYMENT_PROVIDER: 'mock', PAYMENT_MUTATIONS_DISABLED: 'false', NODE_ENV: 'production',
  ADMIN_PHONES: '', OMISE_TEST_SECRET_KEY: '', OMISE_WEBHOOK_SECRET: '', OMISE_WEBHOOK_ENABLED: 'false',
  OMISE_PAYOUT_TEST_ENABLED: 'false', REFUND_CASE_TEST_MODE: 'false',
  PAYMENT_RECONCILIATION_ENABLED: 'false', PAYMENT_WORKER_SECRET: '',
  OPERATIONS_DIR: path.join(directory,'operations'), UPLOAD_DIR: path.join(directory,'uploads') };
for (const key of Object.keys(env)) if (/OMISE|SECRET/.test(key)) env[key] = '';
const schema = spawnSync(process.execPath, ['node_modules/prisma/build/index.js','db','push','--skip-generate'],
  {cwd: root, env, encoding:'utf8'});
assert.equal(schema.status, 0, `Isolated schema setup must succeed: ${schema.stderr.slice(-1200)}`);
const db = new PrismaClient();
const manifest = JSON.parse(readFileSync(path.join(root,'.next/server/server-reference-manifest.json'),'utf8'));
const actionId = (name) => {
  const candidates=Object.entries(manifest.node).filter(([,value])=>value.exportedName===name);
  assert.equal(candidates.length,1,`One build action for ${name}`);
  return candidates[0][0];
};
const base='http://127.0.0.1:3201';
const child=spawn(process.execPath,['node_modules/next/dist/bin/next','start','--hostname','127.0.0.1','--port','3201'],
  {cwd:root,env,stdio:['ignore','pipe','pipe'],windowsHide:true});
let log=''; child.stdout.on('data',b=>{log+=b}); child.stderr.on('data',b=>{log+=b});
const results=[];
const check=async(id,fn)=>{await fn(); results.push({id,result:'PASS'}); console.log(`PASS ${id}`)};
async function action(name,input,cookie='',route='/login') {
  const response=await fetch(base+route,{method:'POST',headers:{'Next-Action':actionId(name),
    'Content-Type':'text/plain;charset=UTF-8','Accept':'text/x-component','Origin':base,
    ...(cookie?{Cookie:cookie}:{})},body:JSON.stringify(input===undefined?[]:[input]),redirect:'manual'});
  const body=await response.text();
  const candidates=body.split('\n').map(line=>{
    const colon=line.indexOf(':'); if(colon<0)return null;
    try{return JSON.parse(line.slice(colon+1))}catch{return null}
  });
  const result=candidates.find(value=>value&&typeof value.ok==='boolean');
  assert.ok(result,`Action ${name} must return a structured result (HTTP ${response.status})`);
  const set=response.headers.getSetCookie().find(value=>value.startsWith('saan_session='));
  return {result,cookie:set?.split(';')[0]??'',status:response.status};
}
async function login(phone) {
  const requested=await action('requestOtp',{phone}); assert.equal(requested.result.ok,true);
  const row=await db.otpCode.findFirstOrThrow({where:{phone},orderBy:{createdAt:'desc'}});
  const verified=await action('verifyOtp',{phone,code:row.code});
  assert.equal(verified.result.ok,true); assert.ok(verified.cookie);
  return verified.cookie;
}
async function assertLoginRedirect(response) {
  if ([303,307,308].includes(response.status)) {
    assert.ok(response.headers.get('location')?.includes('/login'));
    return;
  }
  // App Router may already be streaming the shell when requireUser redirects.
  const html=await response.text();
  assert.equal(response.status,200);
  assert.ok(/NEXT_REDIRECT;replace;\/login(?:\?|;)/.test(html) || /url=\/login(?:\?|["'])/.test(html),
    'A streamed response must carry an explicit login navigation directive');
  assert.equal(html.includes('SYNTHETIC PRIVATE COURSEWORK ADDRESS'),false);
}
try {
  let ready=false;
  for(let i=0;i<90;i++) {
    if(child.exitCode!==null)throw Error('Local test server stopped before readiness');
    try {const r=await fetch(base+'/api/health'); if(r.ok){ready=true;break}} catch{}
    await new Promise(resolve=>setTimeout(resolve,500));
  }
  assert.ok(ready,'New loopback test server must become healthy');
  const users=[];
  for(const [i,phone] of phones.entries()) users.push(await db.user.create({data:{phone,
    name:`Course synthetic ${i}`,role:i===1||i===3?'PROVIDER':'CUSTOMER'}}));
  const [buyer,owner]=users;
  const shop=await db.provider.create({data:{userId:owner.id,name:'ร้านสมมติสำหรับทดสอบรายวิชา',kind:'SHOP',
    status:'VERIFIED',areas:'["BKK"]',phone:owner.phone}});
  const otherShop=await db.provider.create({data:{userId:users[3].id,name:'Other synthetic shop',kind:'SHOP',
    status:'VERIFIED',areas:'["BKK"]',phone:users[3].phone}});
  const product=await db.product.create({data:{providerId:shop.id,name:'ศาลสมมติสำหรับทดสอบ',kind:'MODERN',price:1000}});
  const pack=await db.servicePackage.create({data:{providerId:shop.id,type:'BASE',name:'Synthetic base',price:100}});
  const foreign=await db.servicePackage.create({data:{providerId:otherShop.id,type:'BASE',name:'Other base',price:200}});
  const date='2030-01-02';
  const input={productId:product.id,packageIds:[pack.id,pack.id],placeType:'HOME',area:'BKK',
    address:'SYNTHETIC PRIVATE COURSEWORK ADDRESS',preferredDates:[date],note:'SYNTHETIC PRIVATE NOTE'};
  await check('HTTP-01 unauthenticated page and order creation are denied',async()=>{
    const r=await fetch(base+'/orders',{redirect:'manual'}); await assertLoginRedirect(r);
    assert.equal((await action('createInstallOrder',input,'','/new/checkout')).result.ok,false);
    assert.equal(await db.order.count(),0);
  });
  await action('requestOtp',{phone:buyer.phone});
  await check('HTTP-02 invalid login establishes no session',async()=>{
    const row=await db.otpCode.findFirstOrThrow({where:{phone:buyer.phone},orderBy:{createdAt:'desc'}});
    const wrong=row.code==='000000'?'111111':'000000';
    const r=await action('verifyOtp',{phone:buyer.phone,code:wrong});
    assert.equal(r.result.ok,false); assert.equal(r.cookie,''); assert.equal(await db.session.count(),0);
  });
  const buyerCookie=await login(buyer.phone);
  await check('HTTP-03 valid login resolves the seeded buyer and protects its session',async()=>{
    const session=await db.session.findUniqueOrThrow({where:{token:decodeURIComponent(buyerCookie.split('=')[1])}});
    assert.equal(session.userId,buyer.id);
    assert.equal((await fetch(base+'/orders',{headers:{Cookie:buyerCookie},redirect:'manual'})).status,200);
  });
  let orderId;
  await check('HTTP-04 real action persists server totals and deduplicates packages',async()=>{
    const r=await action('createInstallOrder',input,buyerCookie,'/new/checkout'); assert.equal(r.result.ok,true);
    orderId=r.result.data.orderId;
    const order=await db.order.findUniqueOrThrow({where:{id:orderId},include:{items:true,events:true}});
    assert.equal(order.userId,buyer.id); assert.equal(order.total,1100); assert.equal(order.deposit,330);
    assert.equal(order.items.length,2); assert.equal(order.events.length,1); assert.equal(order.status,'AWAITING_DEPOSIT');
    const r2=await fetch(base+`/orders/${orderId}`,{headers:{Cookie:buyerCookie}});
    assert.ok((await r2.text()).includes(input.address));
  });
  await check('HTTP-05 invalid order actions leave the order count unchanged',async()=>{
    const count=await db.order.count();
    for(const bad of [{...input,area:'NBI'},{...input,packageIds:[foreign.id]},
      {...input,preferredDates:['2000-01-01']},{...input,preferredDates:[]}]) {
      assert.equal((await action('createInstallOrder',bad,buyerCookie,'/new/checkout')).result.ok,false);
      assert.equal(await db.order.count(),count);
    }
    await db.providerBlockedDate.create({data:{providerId:shop.id,date}});
    assert.equal((await action('createInstallOrder',input,buyerCookie,'/new/checkout')).result.ok,false);
    assert.equal(await db.order.count(),count);
    await db.providerBlockedDate.deleteMany({where:{providerId:shop.id}});
  });
  await check('HTTP-10 impossible future dates reject without persisted side effects',async()=>{
    const before = [await db.order.count(), await db.orderItem.count(), await db.orderEvent.count()];
    for (const invalid of ['2030-02-30','2031-02-29','2100-02-29','2030-04-31','2030-13-01','2030-01-00','2030-01-02extra']) {
      const r = await action('createInstallOrder',{...input,preferredDates:[invalid]},buyerCookie,'/new/checkout');
      assert.equal(r.result.ok,false,`Reject impossible calendar date ${invalid}`);
      assert.deepEqual([await db.order.count(),await db.orderItem.count(),await db.orderEvent.count()],before);
    }
  });
  await check('HTTP-11 leap day and Bangkok tomorrow pass while Bangkok today rejects',async()=>{
    const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok'}).format(new Date());
    const tomorrow = new Date(Date.parse(today+'T00:00:00Z')+86400000).toISOString().slice(0,10);
    const before = await db.order.count();
    assert.equal((await action('createInstallOrder',{...input,preferredDates:[today]},buyerCookie,'/new/checkout')).result.ok,false);
    assert.equal(await db.order.count(),before);
    for (const valid of [tomorrow,'2032-02-29','2400-02-29']) {
      const r = await action('createInstallOrder',{...input,preferredDates:[valid]},buyerCookie,'/new/checkout');
      assert.equal(r.result.ok,true,`Accept real future date ${valid}`);
      assert.equal((await db.order.findUniqueOrThrow({where:{id:r.result.data.orderId}})).preferredDates,JSON.stringify([valid]));
    }
    assert.equal(await db.order.count(),before+3);
  });
  await check('HTTP-12 stale product provider and package eligibility reject without writes',async()=>{
    const before = [await db.order.count(),await db.orderItem.count(),await db.orderEvent.count()];
    const reject = async()=>{
      assert.equal((await action('createInstallOrder',input,buyerCookie,'/new/checkout')).result.ok,false);
      assert.deepEqual([await db.order.count(),await db.orderItem.count(),await db.orderEvent.count()],before);
    };
    await db.product.update({where:{id:product.id},data:{active:false}});
    try { await reject(); } finally { await db.product.update({where:{id:product.id},data:{active:true}}); }
    await db.provider.update({where:{id:shop.id},data:{status:'REJECTED'}});
    try { await reject(); } finally { await db.provider.update({where:{id:shop.id},data:{status:'VERIFIED'}}); }
    await db.servicePackage.update({where:{id:pack.id},data:{active:false}});
    try { await reject(); } finally { await db.servicePackage.update({where:{id:pack.id},data:{active:true}}); }
  });
  await check('HTTP-13 repeated valid submissions are distinct unpaid purchase intents',async()=>{
    const before = await db.order.count();
    const ids=[];
    for(let i=0;i<2;i++) {
      const r=await action('createInstallOrder',input,buyerCookie,'/new/checkout');
      assert.equal(r.result.ok,true); ids.push(r.result.data.orderId);
    }
    assert.notEqual(ids[0],ids[1]);
    assert.equal(await db.order.count(),before+2);
    for(const id of ids) {
      const row=await db.order.findUniqueOrThrow({where:{id},include:{items:true,events:true,payments:true}});
      assert.equal(row.status,'AWAITING_DEPOSIT'); assert.equal(row.total,1100);
      assert.equal(row.items.length,2); assert.equal(row.events.length,1); assert.equal(row.payments.length,0);
    }
  });
  const outsiderCookie=await login(users[2].phone);
  const providerCookie=await login(owner.phone);
  const otherProviderCookie=await login(users[3].phone);
  await check('HTTP-06 unrelated session cannot read private order fields or confirm',async()=>{
    for(const cookie of [outsiderCookie,otherProviderCookie]) {
      const r=await fetch(base+`/orders/${orderId}`,{headers:{Cookie:cookie}}); const html=await r.text();
      assert.ok([200,404].includes(r.status)); assert.equal(html.includes(input.address),false);
      assert.equal(html.includes(input.note),false);
      assert.equal((await action('confirmOrder',{orderId,scheduledAt:date+'T10:00:00+07:00'},cookie,'/provider')).result.ok,false);
    }
    assert.equal((await db.order.findUniqueOrThrow({where:{id:orderId}})).status,'AWAITING_DEPOSIT');
  });
  const cancel = (id, cookie = buyerCookie) =>
    action('cancelOrder', { orderId: id }, cookie, '/orders/' + id);
  const cancelFixture = async () => {
    const created = await action('createInstallOrder', input, buyerCookie, '/new/checkout');
    assert.equal(created.result.ok, true);
    return created.result.data.orderId;
  };
  const depositForCancellation = (id) => action('payDeposit',
    { orderId: id, method: 'PROMPTPAY' }, buyerCookie, '/orders/' + id);
  const confirmForCancellation = (id) => action('confirmOrder',
    { orderId: id, scheduledAt: date + 'T12:00:00+07:00' }, providerCookie, '/provider');
  const cancellationState = async (id) => {
    const order = await db.order.findUniqueOrThrow({ where: { id }, omit: { updatedAt: true } });
    return {
      order,
      payments: await db.payment.findMany({ where: { orderId: id }, orderBy: { id: 'asc' } }),
      journal: await db.moneyOperation.findMany({ where: { orderId: id }, orderBy: { id: 'asc' } }),
      events: await db.orderEvent.findMany({ where: { orderId: id }, orderBy: { id: 'asc' } }),
      notices: await db.notification.findMany({
        where: { href: { in: ['/orders/' + id, '/provider/orders/' + id] } }, orderBy: { id: 'asc' },
      }),
    };
  };
  const assertCancelled = async (id, before, paid) => {
    const after = await cancellationState(id);
    assert.deepEqual(after.order, { ...before.order, status: 'CANCELLED' });
    assert.deepEqual(after.payments, before.payments);
    assert.deepEqual(after.journal, before.journal);
    const events = after.events.filter(({ id }) => !before.events.some((event) => event.id === id));
    assert.deepEqual(events.map(({ byRole, title }) => [byRole, title]), [['CUSTOMER', 'ลูกค้ายกเลิกคำสั่ง']]);
    const notices = after.notices.filter(({ id }) => !before.notices.some((notice) => notice.id === id));
    assert.deepEqual(notices.map(({ userId, title }) => [userId, title]), paid ? [[owner.id, 'ลูกค้ายกเลิกคำสั่ง']] : []);
    const response = await fetch(base + '/orders/' + id, { headers: { Cookie: inThai(buyerCookie) } });
    const html = await response.text();
    assert.ok(html.includes('คำสั่งนี้ถูกยกเลิก'));
    assert.equal(html.includes('มียอดชำระที่ต้องคืน ทีมงานกำลังตรวจสอบขั้นตอน ยังไม่ได้คืนเงิน'), paid);
    assert.equal(html.includes('คืนเงินครบแล้ว'), false);
    return after;
  };

  await check('F06-AC-04 cancels an unpaid order without starting a payment', async () => {
    const id = await cancelFixture();
    const before = await cancellationState(id);
    assert.equal(before.order.status, 'AWAITING_DEPOSIT');
    assert.deepEqual(before.payments, []);
    assert.deepEqual(before.journal, []);
    assert.equal((await cancel(id)).result.ok, true);
    const cancelled = await assertCancelled(id, before, false);
    assert.equal((await cancel(id)).result.ok, true);
    assert.equal((await depositForCancellation(id)).result.ok, false);
    assert.deepEqual(await cancellationState(id), cancelled);
  });

  await check('F06-AC-05 paid cancellation preserves the mock deposit and journal', async () => {
    const id = await cancelFixture();
    assert.equal((await depositForCancellation(id)).result.ok, true);
    const before = await cancellationState(id);
    assert.equal(before.order.status, 'AWAITING_PROVIDER');
    assert.deepEqual(before.payments.map(({ kind, amount, status, gateway }) => [kind, amount, status, gateway]),
      [['DEPOSIT', 330, 'PAID', 'mock']]);
    assert.deepEqual(before.journal.map(({ kind, amountMinor, status }) => [kind, amountMinor, status]),
      [['PAYMENT_DEPOSIT', 33000, 'SUCCEEDED']]);
    const attempts = await Promise.all([cancel(id), cancel(id)]);
    assert.ok(attempts.some(({ result }) => result.ok));
    const cancelled = await assertCancelled(id, before, true);
    assert.equal((await cancel(id)).result.ok, true);
    assert.equal((await depositForCancellation(id)).result.ok, false);
    assert.deepEqual(await cancellationState(id), cancelled);
    console.log(JSON.stringify({ test: 'F06-AC-05', orderId: id, code: cancelled.order.code,
      state: cancelled.order.status, paymentStatus: cancelled.payments[0].status, amountBaht: 330,
      refundOperations: cancelled.journal.filter(({ kind }) => kind === 'REFUND').length }));
  });

  await check('F06-AC-06 rejects unauthorized or late cancellation and serializes confirmation', async () => {
    const id = await cancelFixture();
    assert.equal((await depositForCancellation(id)).result.ok, true);
    const awaiting = await cancellationState(id);
    for (const cookie of ['', outsiderCookie, providerCookie, otherProviderCookie]) {
      assert.equal((await cancel(id, cookie)).result.ok, false);
    }
    assert.deepEqual(await cancellationState(id), awaiting);
    const privatePage = await fetch(base + '/orders/' + id, { headers: { Cookie: outsiderCookie } });
    assert.equal((await privatePage.text()).includes(input.address), false);

    assert.equal((await confirmForCancellation(id)).result.ok, true);
    const confirmed = await cancellationState(id);
    assert.equal(confirmed.order.status, 'CONFIRMED');
    assert.equal((await cancel(id)).result.ok, false);
    assert.deepEqual(await cancellationState(id), confirmed);

    const raceId = await cancelFixture();
    assert.equal((await depositForCancellation(raceId)).result.ok, true);
    const before = await cancellationState(raceId);
    const [cancelled, accepted] = await Promise.all([cancel(raceId), confirmForCancellation(raceId)]);
    assert.notEqual(cancelled.result.ok, accepted.result.ok);
    const after = await cancellationState(raceId);
    assert.equal(after.order.status, cancelled.result.ok ? 'CANCELLED' : 'CONFIRMED');
    assert.equal(after.events.length, before.events.length + 1);
    assert.deepEqual(after.payments, before.payments);
    assert.deepEqual(after.journal, before.journal);
    console.log(JSON.stringify({ test: 'F06-AC-06', raceOrderId: raceId,
      acceptedCancellation: cancelled.result.ok, acceptedConfirmation: accepted.result.ok, state: after.order.status }));
  });
  await check('HTTP-07 mock deposit advances once and enables the owning shop',async()=>{
    for(let i=0;i<2;i++) assert.equal((await action('payDeposit',{orderId,method:'PROMPTPAY'},buyerCookie,`/orders/${orderId}`)).result.ok,true);
    assert.equal(await db.payment.count({where:{orderId,status:'PAID'}}),1);
    assert.equal((await db.order.findUniqueOrThrow({where:{id:orderId}})).status,'AWAITING_PROVIDER');
  });
  await check('HTTP-08 blocked confirmation rolls back then open date confirms once',async()=>{
    await db.providerBlockedDate.create({data:{providerId:shop.id,date}});
    const beforeEvents=await db.orderEvent.count({where:{orderId}});
    const beforeNotifications=await db.notification.count();
    const confirmation={orderId,scheduledAt:date+'T10:00:00+07:00'};
    assert.equal((await action('confirmOrder',confirmation,providerCookie,'/provider')).result.ok,false);
    assert.equal(await db.orderEvent.count({where:{orderId}}),beforeEvents);
    assert.equal(await db.notification.count(),beforeNotifications);
    assert.equal((await db.order.findUniqueOrThrow({where:{id:orderId}})).scheduledAt,null);
    await db.providerBlockedDate.deleteMany({where:{providerId:shop.id}});
    assert.equal((await action('confirmOrder',confirmation,providerCookie,'/provider')).result.ok,true);
    assert.equal((await action('confirmOrder',confirmation,providerCookie,'/provider')).result.ok,false);
    assert.equal(await db.orderEvent.count({where:{orderId}}),beforeEvents+1);
    assert.equal((await db.order.findUniqueOrThrow({where:{id:orderId}})).status,'CONFIRMED');
    assert.ok((await (await fetch(base+`/orders/${orderId}`,{headers:{Cookie:buyerCookie}})).text()).includes(input.address));
  });
  await check('D2-T4-01 shop owns catalog edits and stored order prices stay fixed', async () => {
    const route = '/provider?tab=catalog';
    const productInput = {
      name: 'T4 SYNTHETIC CATALOG ORIGINAL', kind: 'MODERN', price: 2490, active: true,
    };
    const created = await action('saveProduct', productInput, providerCookie, route);
    assert.equal(created.result.ok, true);
    const productId = created.result.data.productId;
    const saved = await db.product.findUniqueOrThrow({ where: { id: productId } });
    assert.equal(saved.providerId, shop.id);
    const order = await action('createInstallOrder', { ...input, productId }, buyerCookie, '/new/checkout');
    assert.equal(order.result.ok, true);

    const updated = { ...productInput, id: productId, name: 'T4 SYNTHETIC CATALOG UPDATED', price: 2890 };
    for (const cookie of ['', buyerCookie, otherProviderCookie]) {
      assert.equal((await action('saveProduct', updated, cookie, route)).result.ok, false);
    }
    assert.deepEqual(await db.product.findUniqueOrThrow({ where: { id: productId } }), saved);
    assert.equal((await action('saveProduct', updated, providerCookie, route)).result.ok, true);
    const persisted = await db.product.findUniqueOrThrow({ where: { id: productId } });
    assert.equal(persisted.name, updated.name);
    assert.equal(persisted.price, 2890);

    const ownerPage = await fetch(base + route, { headers: { Cookie: providerCookie } });
    const publicPage = await fetch(base + '/products/' + productId);
    const publicDetails = await publicPage.text();
    assert.ok((await ownerPage.text()).includes(updated.name));
    assert.ok(publicDetails.includes(updated.name) && publicDetails.includes('2,890'));
    const existing = await db.order.findUniqueOrThrow({
      where: { id: order.result.data.orderId }, include: { items: true },
    });
    assert.equal(existing.total, 2590);
    assert.equal(existing.items.find((item) => item.productId === productId).price, 2490);

    assert.equal((await action('saveProduct', { ...updated, active: false }, providerCookie, route)).result.ok, true);
    const hidden = await fetch(base + '/products/' + productId);
    assert.equal((await hidden.text()).includes(updated.name), false);
    console.log(JSON.stringify({ test: 'D2-T4-01', productId, updatedPrice: persisted.price,
      storedOrderTotal: existing.total, storedOrderItemPrice: 2490, inactiveHidden: true }));
  });

  await check('D2-T4-02A existing finance summaries are shop-scoped and state-aware', async () => {
    const financeRoute = '/provider/finance';
    const summary = async (cookie) => {
      const response = await fetch(base + financeRoute, { headers: { Cookie: inThai(cookie) } });
      assert.equal(response.status, 200);
      return (await response.text()).replaceAll('<!-- -->', '');
    };
    const amountUnder = (html, label) => {
      const pair = [...html.matchAll(/<dt[^>]*>([^<]+)<\/dt><dd[^>]*>([^<]+)<\/dd>/g)]
        .find(([, title]) => title === label);
      assert.ok(pair, 'Missing finance summary: ' + label);
      return Number(pair[2].replace(/[฿,]/g, ''));
    };
    const awaiting = 'ยอดรอจ่ายจากงานที่ตรวจรับแล้ว';
    const successful = 'ยอดจ่ายสำเร็จในรายการที่แสดง';
    const beforeA = await summary(providerCookie);
    const beforeB = await summary(otherProviderCookie);
    const fixtures = [
      { code: 'T4-A-COMPLETE', providerId: shop.id, status: 'COMPLETED', total: 2400, paid: 2400 },
      { code: 'T4-A-CANCELLED', providerId: shop.id, status: 'CANCELLED', total: 1700, paid: 510 },
      { code: 'T4-A-INCOMPLETE', providerId: shop.id, status: 'CONFIRMED', total: 1800, paid: 540 },
      { code: 'T4-A-SETTLED', providerId: shop.id, status: 'COMPLETED', total: 1300, paid: 1300, payout: 130000 },
      { code: 'T4-B-COMPLETE', providerId: otherShop.id, status: 'COMPLETED', total: 3600, paid: 3600 },
    ];
    for (const fixture of fixtures) {
      const order = await db.order.create({ data: {
        code: fixture.code, providerId: fixture.providerId, userId: buyer.id, status: fixture.status,
        type: 'REPAIR', area: 'BKK', address: 'Synthetic finance scope case',
        total: fixture.total, deposit: Math.round(fixture.total * 0.3),
        payments: { create: {
          kind: 'DEPOSIT', amount: fixture.paid, method: 'PROMPTPAY', status: 'PAID', gateway: 'mock',
        } },
      } });
      const payout = fixture.payout;
      await db.moneyOperation.create({ data: {
        orderId: order.id, requestedBy: buyer.id, key: 'T4-JOURNAL-' + fixture.code,
        kind: payout ? 'PAYOUT' : 'PAYMENT_DEPOSIT', amountMinor: payout ?? fixture.paid * 100,
        status: 'SUCCEEDED', gateway: 'mock',
      } });
    }
    const afterA = await summary(providerCookie);
    const afterB = await summary(otherProviderCookie);
    for (const fixture of fixtures) {
      assert.equal(afterA.includes(fixture.code), fixture.providerId === shop.id);
      assert.equal(afterB.includes(fixture.code), fixture.providerId === otherShop.id);
    }
    assert.equal(amountUnder(afterA, awaiting) - amountUnder(beforeA, awaiting), 2400);
    assert.equal(amountUnder(afterA, successful) - amountUnder(beforeA, successful), 1300);
    assert.equal(amountUnder(afterB, awaiting) - amountUnder(beforeB, awaiting), 3600);
    assert.equal(amountUnder(afterB, successful) - amountUnder(beforeB, successful), 0);
    console.log(JSON.stringify({ test: 'D2-T4-02A', pendingPayoutIncrease: [2400, 3600],
      completedPayoutIncrease: [1300, 0], scope: 'shop finance, latest eligible orders' }));
  });

  await check('D2-T4-02B monthly sales use Bangkok boundaries and shop ownership', async () => {
    const fixtures = [
      { code: 'SALES-A-BEFORE', providerId: shop.id, status: 'COMPLETED', total: 900, at: '2025-10-31T16:59:59Z' },
      { code: 'SALES-A-FIRST', providerId: shop.id, status: 'COMPLETED', total: 2100, at: '2025-10-31T17:00:00Z' },
      { code: 'SALES-A-CANCEL', providerId: shop.id, status: 'CANCELLED', total: 1500, at: '2025-11-10T04:00:00Z' },
      { code: 'SALES-A-LAST', providerId: shop.id, status: 'COMPLETED', total: 3200, at: '2025-11-30T16:59:59Z' },
      { code: 'SALES-A-AFTER', providerId: shop.id, status: 'COMPLETED', total: 1200, at: '2025-11-30T17:00:00Z' },
      { code: 'SALES-B-COMPLETE', providerId: otherShop.id, status: 'COMPLETED', total: 700, at: '2025-11-12T04:00:00Z' },
    ];
    for (const { at, ...fixture } of fixtures) {
      await db.order.create({ data: {
        ...fixture, userId: buyer.id, type: 'REPAIR', area: 'BKK', address: 'Synthetic sales scope',
        deposit: Math.round(fixture.total * 0.3), createdAt: new Date(at),
      } });
    }
    const route = '/provider/finance?month=2025-11';
    async function values(cookie, url) {
      const response = await fetch(base + url, { headers: { Cookie: inThai(cookie) } });
      assert.equal(response.status, 200);
      const html = (await response.text()).replaceAll('<!-- -->', '');
      assert.ok(html.includes('สรุปยอดขายรายเดือน'));
      return [...html.matchAll(/<dt>(คำสั่งซื้อทั้งหมด|งานที่ตรวจรับแล้ว|มูลค่างานที่ตรวจรับแล้ว)<\/dt><dd[^>]*>([^<]+)<\/dd>/g)]
        .map(([, , number]) => Number(number.replace(/[฿,]/g, '')));
    }
    assert.deepEqual(await values(providerCookie, route), [3, 2, 5300]);
    assert.deepEqual(await values(otherProviderCookie, route + '&providerId=' + shop.id), [1, 1, 700]);
    assert.deepEqual(await values(providerCookie, '/provider/finance?month=2025-10'), [1, 1, 900]);
    assert.deepEqual(await values(providerCookie, '/provider/finance?month=2025-12'), [1, 1, 1200]);
    const unrelated = await fetch(base + route, { headers: { Cookie: inThai(buyerCookie) }, redirect: 'manual' });
    assert.equal((await unrelated.text()).includes('สรุปยอดขายรายเดือน'), false);
    console.log(JSON.stringify({ test: 'D2-T4-02B', month: '2025-11', shopA: [3, 2, 5300], shopB: [1, 1, 700] }));
  });

  const vowInput = {
    place: 'F07 SYNTHETIC PRIVATE PLACE',
    wish: 'F07 SYNTHETIC PRIVATE WISH',
    promise: 'F07 SYNTHETIC PRIVATE PROMISE',
  };
  const shrineInput = {
    name: 'F07 SYNTHETIC PRIVATE SHRINE', kind: 'MODERN', area: 'BKK',
    address: 'F07 SYNTHETIC PRIVATE SHRINE ADDRESS',
  };
  const privatePage = async (route, cookie) => {
    const response = await fetch(base + route, { headers: { Cookie: inThai(cookie) } });
    return response.text();
  };
  let vowId;
  let shrineId;
  const readVow = (id = vowId) => db.vow.findUniqueOrThrow({ where: { id } });
  const changePin = (location, cookie = buyerCookie) =>
    action('setVowLocation', { vowId, location }, cookie, '/vows/' + vowId);

  await check('F07-AC-01 private vow pin persists, validates, and clears', async () => {
    const created = await action('createVow', vowInput, buyerCookie, '/vows/new');
    assert.equal(created.result.ok, true);
    vowId = created.result.data.vowId;
    const route = '/vows/' + vowId;
    const legacy = await readVow();
    assert.equal(legacy.userId, buyer.id);
    assert.equal(legacy.lat, null);
    assert.equal(legacy.lng, null);
    assert.ok((await privatePage(route, buyerCookie)).includes('เพิ่มหมุดสถานที่บน'));

    const pin = { lat: 13.75612345, lng: 100.50123456 };
    assert.equal((await changePin(pin)).result.ok, true);
    const stored = await readVow();
    assert.equal(stored.lat, 13.756123);
    assert.equal(stored.lng, 100.501235);
    const ownerPage = await privatePage(route, buyerCookie);
    assert.ok(ownerPage.includes('13.756123') && ownerPage.includes('100.501235'));
    assert.ok(ownerPage.includes(vowInput.place) && ownerPage.includes('เปิดเส้นทางใน Google Maps'));
    const unrelatedPage = await privatePage(route, outsiderCookie);
    const unrelatedList = await privatePage('/vows', outsiderCookie);
    for (const secret of [...Object.values(vowInput), '13.756123', '100.501235']) {
      assert.equal(unrelatedPage.includes(secret), false);
      assert.equal(unrelatedList.includes(secret), false);
    }

    assert.equal((await changePin({ lat: 13.74, lng: 100.49 }, outsiderCookie)).result.ok, false);
    assert.equal((await changePin(null, '')).result.ok, false);
    for (const invalid of [{ lat: 0, lng: 0 }, { lat: 13.75 }]) {
      assert.equal((await changePin(invalid)).result.ok, false);
    }
    assert.deepEqual(await readVow(), stored);

    assert.equal((await changePin(null)).result.ok, true);
    const cleared = await readVow();
    assert.equal(cleared.lat, null);
    assert.equal(cleared.lng, null);
    for (const [field, value] of Object.entries(vowInput)) assert.equal(cleared[field], value);
    console.log(JSON.stringify({ test: 'F07-AC-01', vowId, saved: [stored.lat, stored.lng],
      invalidAndForeignPreservedPin: true, cleared: [cleared.lat, cleared.lng] }));
  });

  await check('F07-AC-02 owner controls vow status, reminder and deletion', async () => {
    const route = '/vows/' + vowId;
    const reminder = { vowId, remindAt: '2028-02-29' };
    const status = { vowId, status: 'GRANTED' };
    const before = await readVow();
    for (const [name, input] of [
      ['setVowReminder', reminder], ['setVowStatus', status], ['deleteVow', { vowId }],
    ]) {
      assert.equal((await action(name, input, outsiderCookie, route)).result.ok, false);
    }
    assert.deepEqual(await readVow(), before);

    assert.equal((await action('setVowReminder', reminder, buyerCookie, route)).result.ok, true);
    assert.equal((await action('setVowStatus', status, buyerCookie, route)).result.ok, true);
    let saved = await readVow();
    assert.equal(saved.remindAt.toISOString(), '2028-02-29T05:00:00.000Z');
    assert.equal(saved.status, 'GRANTED');
    assert.equal((await action('setVowReminder', { vowId, remindAt: null }, buyerCookie, route)).result.ok, true);
    saved = await readVow();
    assert.equal(saved.remindAt, null);
    assert.equal(saved.remindedAt, null);

    assert.equal((await action('deleteVow', { vowId }, buyerCookie, route)).result.ok, true);
    assert.equal(await db.vow.findUnique({ where: { id: vowId } }), null);
    assert.equal((await privatePage('/vows', buyerCookie)).includes(vowInput.place), false);
  });

  await check('F07-AC-03 shrine and care history are scoped to the owner', async () => {
    const created = await action('createShrine', { ...shrineInput, installedAt: '2024-02-29' }, buyerCookie, '/shrines/new');
    assert.equal(created.result.ok, true);
    shrineId = created.result.data.shrineId;
    const route = '/shrines/' + shrineId;
    const saved = await db.shrine.findUniqueOrThrow({ where: { id: shrineId } });
    assert.equal(saved.userId, buyer.id);
    assert.equal(saved.installedAt.toISOString(), '2024-02-29T05:00:00.000Z');
    const care = { shrineId, title: 'F07 SYNTHETIC PRIVATE CARE LOG', doneAt: '2024-02-29' };
    assert.equal((await action('addCareLog', care, outsiderCookie, route)).result.ok, false);
    assert.equal(await db.careLog.count({ where: { shrineId } }), 0);
    assert.equal((await action('addCareLog', care, buyerCookie, route)).result.ok, true);
    const log = await db.careLog.findFirstOrThrow({ where: { shrineId } });

    const ownerPage = await privatePage(route, buyerCookie);
    const unrelatedPage = await privatePage(route, outsiderCookie);
    for (const secret of [shrineInput.name, shrineInput.address, care.title]) {
      assert.ok(ownerPage.includes(secret));
      assert.equal(unrelatedPage.includes(secret), false);
    }
    assert.equal((await privatePage('/shrines', outsiderCookie)).includes(shrineInput.name), false);
    assert.equal((await action('deleteCareLog', { careLogId: log.id }, outsiderCookie, route)).result.ok, false);
    assert.equal((await action('deleteShrine', { shrineId }, outsiderCookie, route)).result.ok, false);
    assert.deepEqual(await db.careLog.findUnique({ where: { id: log.id } }), log);

    assert.equal((await action('deleteCareLog', { careLogId: log.id }, buyerCookie, route)).result.ok, true);
    assert.equal(await db.careLog.count({ where: { shrineId } }), 0);
    assert.equal((await action('addCareLog', care, buyerCookie, route)).result.ok, true);
    assert.equal((await action('deleteShrine', { shrineId }, buyerCookie, route)).result.ok, true);
    assert.equal(await db.shrine.findUnique({ where: { id: shrineId } }), null);
    assert.equal(await db.careLog.count({ where: { shrineId } }), 0);
  });

  await check('F07-AC-04 invalid calendar dates do not write personal records', async () => {
    const invalid = '2025-02-29';
    const newVow = await action('createVow', vowInput, buyerCookie, '/vows/new');
    const newShrine = await action('createShrine', shrineInput, buyerCookie, '/shrines/new');
    assert.equal(newVow.result.ok, true);
    assert.equal(newShrine.result.ok, true);
    const stagedVowId = newVow.result.data.vowId;
    const stagedShrineId = newShrine.result.data.shrineId;
    const vowBefore = await readVow(stagedVowId);
    const counts = async () => Promise.all([
      db.vow.count(), db.shrine.count(), db.careLog.count({ where: { shrineId: stagedShrineId } }),
    ]);
    const before = await counts();
    for (const [name, input, route] of [
      ['createShrine', { ...shrineInput, installedAt: invalid }, '/shrines/new'],
      ['createVow', { ...vowInput, remindAt: invalid }, '/vows/new'],
      ['setVowReminder', { vowId: stagedVowId, remindAt: invalid }, '/vows/' + stagedVowId],
      ['addCareLog', { shrineId: stagedShrineId, title: 'Invalid date', doneAt: invalid }, '/shrines/' + stagedShrineId],
    ]) {
      assert.equal((await action(name, input, buyerCookie, route)).result.ok, false, name + ' must reject ' + invalid);
      assert.deepEqual(await counts(), before);
      assert.deepEqual(await readVow(stagedVowId), vowBefore);
    }
    assert.equal((await action('deleteVow', { vowId: stagedVowId }, buyerCookie, '/vows/' + stagedVowId)).result.ok, true);
    assert.equal((await action('deleteShrine', { shrineId: stagedShrineId }, buyerCookie, '/shrines/' + stagedShrineId)).result.ok, true);
  });

  await check('L7-T03 current shop lead time rejects a stale earliest date without writes',async()=>{
    const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok'}).format(new Date());
    const dateAfter = (days) => new Date(Date.parse(today+'T00:00:00Z') + days * 86400000).toISOString().slice(0,10);
    const counts = async () => [await db.order.count(), await db.orderItem.count(), await db.orderEvent.count()];
    assert.equal((await db.provider.findUniqueOrThrow({where:{id:shop.id}})).bookingLeadDays,1);
    await db.provider.update({where:{id:shop.id},data:{bookingLeadDays:3}});
    try {
      for (const dates of [[dateAfter(1)], [dateAfter(2), dateAfter(3)]]) {
        const before = await counts();
        const attempt = await action('createInstallOrder',{...input,preferredDates:dates},buyerCookie,'/new/checkout');
        const after = await counts();
        console.log(JSON.stringify({test:'L7-T03',today,dates,accepted:attempt.result.ok,
          writes:after.map((count,index)=>count-before[index])}));
        assert.equal(attempt.result.ok,false,'Configured shop must reject dates before its 3-day minimum');
        assert.deepEqual(after,before,'Rejected booking must not write an order, items, or events');
      }
      const eligible = await action('createInstallOrder',{...input,preferredDates:[dateAfter(3)]},buyerCookie,'/new/checkout');
      assert.equal(eligible.result.ok,true);
      assert.equal((await db.order.findUniqueOrThrow({where:{id:eligible.result.data.orderId}})).preferredDates,JSON.stringify([dateAfter(3)]));
      assert.equal((await db.order.findUniqueOrThrow({where:{id:orderId}})).status,'CONFIRMED');
    } finally {
      await db.provider.update({where:{id:shop.id},data:{bookingLeadDays:1}});
    }
  });
  const communicationFixture = async () => {
    const created = await action('createInstallOrder', input, buyerCookie, '/new/checkout');
    assert.equal(created.result.ok, true);
    return created.result.data.orderId;
  };
  const orderCommunication = async (id) => ({
    messages: await db.orderMessage.findMany({ where: { orderId: id }, orderBy: { id: 'asc' } }),
    reviews: await db.review.findMany({ where: { orderId: id }, orderBy: { id: 'asc' } }),
    notices: await db.notification.findMany({
      where: { href: { in: ['/orders/' + id, '/provider/orders/' + id] } }, orderBy: { id: 'asc' },
    }),
  });
  const readOrderCommunicationPage = async (route, cookie) => {
    const response = await fetch(base + route, { headers: { Cookie: cookie } });
    return response.text();
  };
  const admin = await db.user.create({ data: { phone: adminFixturePhone, name: 'Synthetic course administrator', role: 'ADMIN' } });
  const adminCookie = await login(admin.phone);

  await check('F06-AC-07 persists participant messages and enforces chat boundaries', async () => {
    const id = await communicationFixture();
    const buyerRoute = '/orders/' + id;
    const providerRoute = '/provider/orders/' + id;
    const posted = (body, cookie, route = buyerRoute) => action('sendOrderMessage', { orderId: id, body }, cookie, route);
    const customerText = 'F06 SYNTHETIC BUYER MESSAGE';
    const initial = await orderCommunication(id);
    assert.equal((await posted('  ' + customerText + '  ', buyerCookie)).result.ok, true);
    const customerState = await orderCommunication(id);
    assert.deepEqual(customerState.messages.map(({ senderId, body }) => [senderId, body]), [[buyer.id, customerText]]);
    assert.deepEqual(customerState.notices.map(({ userId, body }) => [userId, body]), [[owner.id, customerText]]);
    assert.deepEqual(initial.messages, []);

    assert.equal((await action('payDeposit', { orderId: id, method: 'PROMPTPAY' }, buyerCookie, buyerRoute)).result.ok, true);
    const beforeReplies = await orderCommunication(id);
    const providerText = 'F06 SYNTHETIC SHOP MESSAGE';
    const adminText = 'F06 SYNTHETIC ADMIN MESSAGE';
    assert.equal((await posted(providerText, providerCookie, providerRoute)).result.ok, true);
    assert.equal((await posted(adminText, adminCookie, '/admin')).result.ok, true);
    const saved = await orderCommunication(id);
    const actualMessages = new Map(saved.messages.map(({ senderId, body }) => [senderId, body]));
    assert.equal(saved.messages.length, 3);
    assert.deepEqual(actualMessages, new Map([[buyer.id, customerText], [owner.id, providerText], [admin.id, adminText]]));
    const newNotices = saved.notices.filter(({ id }) => !beforeReplies.notices.some((notice) => notice.id === id));
    assert.deepEqual(newNotices.map(({ userId, body }) => [userId, body]).sort(), [
      [buyer.id, providerText], [buyer.id, adminText], [owner.id, adminText],
    ].sort());
    for (const [route, cookie] of [[buyerRoute, buyerCookie], [providerRoute, providerCookie]]) {
      const html = await readOrderCommunicationPage(route, cookie);
      for (const message of [customerText, providerText, adminText]) assert.ok(html.includes(message));
    }
    const denied = await readOrderCommunicationPage(buyerRoute, outsiderCookie);
    for (const message of [customerText, providerText, adminText]) assert.equal(denied.includes(message), false);
    for (const cookie of ['', outsiderCookie, otherProviderCookie]) {
      assert.equal((await posted('Unauthorized synthetic message', cookie)).result.ok, false);
    }
    assert.equal((await posted('  ', buyerCookie)).result.ok, false);
    assert.deepEqual(await orderCommunication(id), saved);

    const cancelledId = await communicationFixture();
    const route = '/orders/' + cancelledId;
    const payload = { orderId: cancelledId, body: 'F06 SYNTHETIC CANCELLED HISTORY' };
    assert.equal((await action('sendOrderMessage', payload, buyerCookie, route)).result.ok, true);
    assert.equal((await action('cancelOrder', { orderId: cancelledId }, buyerCookie, route)).result.ok, true);
    const beforeDenied = await orderCommunication(cancelledId);
    for (const cookie of [buyerCookie, providerCookie, adminCookie]) {
      assert.equal((await action('sendOrderMessage', { ...payload, body: 'After cancellation' }, cookie, route)).result.ok, false);
    }
    assert.deepEqual(await orderCommunication(cancelledId), beforeDenied);
    assert.equal(beforeDenied.messages[0].body, payload.body);
    console.log(JSON.stringify({ test: 'F06-AC-07', orderId: id, messages: saved.messages.length,
      cancelledOrderId: cancelledId, preservedMessages: beforeDenied.messages.length }));
  });

  await check('F06-AC-08 completed order accepts exactly one eligible review', async () => {
    const id = await communicationFixture();
    const buyerRoute = '/orders/' + id;
    const providerRoute = '/provider/orders/' + id;
    const comment = 'F06 SYNTHETIC COMPLETION REVIEW';
    const review = (cookie, rating = 5) =>
      action('submitReview', { orderId: id, rating, comment }, cookie, buyerRoute);
    const unpaid = await orderCommunication(id);
    assert.equal((await review(buyerCookie)).result.ok, false);
    assert.deepEqual(await orderCommunication(id), unpaid);
    assert.equal((await action('payDeposit', { orderId: id, method: 'PROMPTPAY' }, buyerCookie, buyerRoute)).result.ok, true);
    assert.equal((await action('confirmOrder', { orderId: id, scheduledAt: date + 'T13:00:00+07:00' }, providerCookie, '/provider')).result.ok, true);
    assert.equal((await action('markOrderDone', { orderId: id }, providerCookie, providerRoute)).result.ok, true);
    assert.equal((await action('confirmCompletion', { orderId: id, method: 'PROMPTPAY' }, buyerCookie, buyerRoute)).result.ok, true);
    assert.equal((await db.order.findUniqueOrThrow({ where: { id } })).status, 'COMPLETED');

    const completed = await orderCommunication(id);
    for (const cookie of ['', outsiderCookie, providerCookie, adminCookie]) {
      assert.equal((await review(cookie)).result.ok, false);
    }
    assert.equal((await review(buyerCookie, 6)).result.ok, false);
    assert.deepEqual(await orderCommunication(id), completed);

    const attempts = await Promise.all([review(buyerCookie), review(buyerCookie)]);
    assert.equal(attempts.filter(({ result }) => result.ok).length, 1);
    const reviewed = await orderCommunication(id);
    assert.deepEqual(reviewed.reviews.map(({ userId, providerId, rating, comment }) => [userId, providerId, rating, comment]),
      [[buyer.id, shop.id, 5, comment]]);
    const notices = reviewed.notices.filter(({ id }) => !completed.notices.some((notice) => notice.id === id));
    assert.deepEqual(notices.map(({ userId, title }) => [userId, title]), [[owner.id, 'คุณได้รับรีวิว 5 ดาว']]);
    assert.equal((await review(buyerCookie)).result.ok, false);
    assert.deepEqual(await orderCommunication(id), reviewed);
    assert.ok((await readOrderCommunicationPage(buyerRoute, buyerCookie)).includes(comment));
    assert.ok((await readOrderCommunicationPage(providerRoute, providerCookie)).includes(comment));
    assert.equal((await readOrderCommunicationPage(buyerRoute, outsiderCookie)).includes(comment), false);
    console.log(JSON.stringify({ test: 'F06-AC-08', orderId: id, reviewId: reviewed.reviews[0].id,
      rating: reviewed.reviews[0].rating, outcomes: attempts.map(({ result }) => result.ok), newNotices: notices.length }));
  });

  await check('L7-T02 verified owners set only their own valid lead time',async()=>{
    const settings = { name:shop.name,kind:'SHOP',phone:owner.phone,areas:['BKK'] };
    const update = (payload,cookie) => action('updateProviderProfile',payload,cookie,'/provider');
    const lead = async id => (await db.provider.findUniqueOrThrow({where:{id}})).bookingLeadDays;
    for (const invalid of [0,-1,8,1.5,null,'3']) {
      assert.equal((await update({...settings,bookingLeadDays:invalid},providerCookie)).result.ok,false);
      assert.equal(await lead(shop.id),1);
    }
    assert.equal((await update({...settings,bookingLeadDays:3},'')).result.ok,false);
    assert.equal((await update({...settings,bookingLeadDays:3,providerId:shop.id},outsiderCookie)).result.ok,false);
    await db.provider.update({where:{id:otherShop.id},data:{status:'PENDING'}});
    assert.equal((await update({...settings,bookingLeadDays:3,providerId:shop.id},otherProviderCookie)).result.ok,false);
    await db.provider.update({where:{id:otherShop.id},data:{status:'VERIFIED'}});
    assert.equal((await update({...settings,name:otherShop.name,phone:users[3].phone,bookingLeadDays:4,providerId:shop.id},otherProviderCookie)).result.ok,true);
    assert.equal(await lead(otherShop.id),4);
    assert.equal(await lead(shop.id),1);
    assert.equal((await update({...settings,bookingLeadDays:3},providerCookie)).result.ok,true);
    assert.equal(await lead(shop.id),3);
    assert.equal((await update(settings,providerCookie)).result.ok,true);
    assert.equal(await lead(shop.id),3);
  });
  await check('L7-T05 raising lead time leaves an existing order confirmable',async()=>{
    const today = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Bangkok'}).format(new Date());
    const tomorrow = new Date(Date.parse(today+'T00:00:00Z')+86400000).toISOString().slice(0,10);
    await db.provider.update({where:{id:shop.id},data:{bookingLeadDays:1}});
    const creation = await action('createInstallOrder',{...input,preferredDates:[tomorrow]},buyerCookie,'/new/checkout');
    assert.equal(creation.result.ok,true);
    const id = creation.result.data.orderId;
    await db.provider.update({where:{id:shop.id},data:{bookingLeadDays:5}});
    assert.equal((await action('payDeposit',{orderId:id,method:'PROMPTPAY'},buyerCookie,`/orders/${id}`)).result.ok,true);
    assert.equal((await action('confirmOrder',{orderId:id,scheduledAt:tomorrow+'T10:00:00+07:00'},providerCookie,'/provider')).result.ok,true);
    const saved = await db.order.findUniqueOrThrow({where:{id}});
    assert.equal(saved.preferredDates,JSON.stringify([tomorrow]));
    assert.equal(saved.status,'CONFIRMED');
  });
  const readFulfillment = async (id) => ({
    order: await db.order.findUniqueOrThrow({ where: { id } }),
    payments: await db.payment.findMany({ where: { orderId: id }, orderBy: { kind: 'asc' } }),
    journal: await db.moneyOperation.findMany({
      where: { orderId: id, kind: { in: ['PAYMENT_DEPOSIT', 'PAYMENT_BALANCE'] } }, orderBy: { kind: 'asc' },
    }),
    events: await db.orderEvent.findMany({ where: { orderId: id }, orderBy: { id: 'asc' } }),
    notices: await db.notification.findMany({
      where: { href: { in: ['/orders/' + id, '/provider/orders/' + id] } }, orderBy: { id: 'asc' },
    }),
  });
  const fulfill = (id, cookie = providerCookie) =>
    action('markOrderDone', { orderId: id }, cookie, '/provider/orders/' + id);
  const settle = (id, cookie = buyerCookie) =>
    action('confirmCompletion', { orderId: id, method: 'PROMPTPAY' }, cookie, '/orders/' + id);

  const assertSettlement = (before, after, balance) => {
    assert.equal(after.order.status, 'COMPLETED');
    const paid = after.payments.filter(({ status }) => status === 'PAID');
    assert.deepEqual(paid.map(({ kind, amount, gateway }) => ({ kind, amount, gateway })), [
      { kind: 'BALANCE', amount: balance, gateway: 'mock' },
      { kind: 'DEPOSIT', amount: before.order.total - balance, gateway: 'mock' },
    ]);
    const balanceOperations = after.journal.filter(({ kind }) => kind === 'PAYMENT_BALANCE');
    assert.equal(balanceOperations.length, 1);
    assert.equal(balanceOperations[0].status, 'SUCCEEDED');
    assert.equal(balanceOperations[0].amountMinor, balance * 100);
    assert.equal(balanceOperations[0].gatewayRef, paid[0].gatewayRef);
    assert.equal(balanceOperations[0].requestedBy, buyer.id);
    const newEvents = after.events.filter(({ id }) => !before.events.some((event) => event.id === id));
    assert.deepEqual(newEvents.map(({ byRole, title }) => [byRole, title]), [['CUSTOMER', 'ลูกค้าตรวจรับงานแล้ว']]);
    const newNotices = after.notices.filter(({ id }) => !before.notices.some((notice) => notice.id === id));
    assert.deepEqual(newNotices.map(({ userId, title }) => [userId, title]), [[owner.id, 'ลูกค้าตรวจรับงานแล้ว']]);
  };

  let repairOrderId;
  await check('F06-AC-01 quote-derived repair rejects premature and foreign transitions', async () => {
    const created = await action('createRequest', {
      type: 'REPAIR', description: 'F06 synthetic shrine repair', area: 'BKK',
      address: 'F06 private synthetic address', photoUrls: [],
    }, buyerCookie, '/request/new');
    assert.equal(created.result.ok, true);
    const requestId = created.result.data.requestId;
    assert.equal((await action('sendQuote', { requestId, price: 2593 }, providerCookie, '/provider?tab=requests')).result.ok, true);
    const quote = await db.quote.findFirstOrThrow({ where: { requestId } });
    const accepted = await action('acceptQuote', { quoteId: quote.id }, buyerCookie, '/requests/' + requestId);
    assert.equal(accepted.result.ok, true);
    repairOrderId = accepted.result.data.orderId;

    const unpaid = await readFulfillment(repairOrderId);
    assert.equal(unpaid.order.status, 'AWAITING_DEPOSIT');
    assert.equal((await fulfill(repairOrderId)).result.ok, false);
    assert.equal((await settle(repairOrderId)).result.ok, false);
    assert.deepEqual(await readFulfillment(repairOrderId), unpaid);

    assert.equal((await action('payDeposit', { orderId: repairOrderId, method: 'PROMPTPAY' }, buyerCookie, '/orders/' + repairOrderId)).result.ok, true);
    assert.equal((await action('confirmOrder', {
      orderId: repairOrderId, scheduledAt: date + 'T11:00:00+07:00',
    }, providerCookie, '/provider')).result.ok, true);
    const confirmed = await readFulfillment(repairOrderId);
    assert.equal(confirmed.order.status, 'CONFIRMED');
    assert.equal(confirmed.order.total, 2593);
    assert.equal(confirmed.order.deposit, 778);
    for (const cookie of ['', buyerCookie, otherProviderCookie]) {
      assert.equal((await fulfill(repairOrderId, cookie)).result.ok, false);
    }
    assert.equal((await settle(repairOrderId)).result.ok, false);
    assert.deepEqual(await readFulfillment(repairOrderId), confirmed);
  });

  await check('F06-AC-02 delivers and settles one mock balance on the quote-derived repair', async () => {
    const confirmed = await readFulfillment(repairOrderId);
    assert.equal((await fulfill(repairOrderId)).result.ok, true);
    const done = await readFulfillment(repairOrderId);
    assert.equal(done.order.status, 'DONE');
    const deliveryEvents = done.events.filter(({ id }) => !confirmed.events.some((event) => event.id === id));
    assert.deepEqual(deliveryEvents.map(({ byRole, title }) => [byRole, title]), [['PROVIDER', 'ร้านแจ้งว่างานเสร็จ']]);
    const deliveryNotices = done.notices.filter(({ id }) => !confirmed.notices.some((notice) => notice.id === id));
    assert.deepEqual(deliveryNotices.map(({ userId, title }) => [userId, title]), [[buyer.id, 'ร้านแจ้งว่างานเสร็จ']]);
    const buyerUrl = base + '/orders/' + repairOrderId;
    const awaiting = await fetch(buyerUrl, { headers: { Cookie: inThai(buyerCookie) } });
    assert.ok((await awaiting.text()).includes('ร้านทำงานเสร็จแล้ว รอคุณตรวจรับ'));

    for (const cookie of ['', outsiderCookie, providerCookie]) {
      assert.equal((await settle(repairOrderId, cookie)).result.ok, false);
    }
    assert.equal((await fulfill(repairOrderId)).result.ok, false);
    assert.deepEqual(await readFulfillment(repairOrderId), done);

    const attempts = await Promise.all([settle(repairOrderId), settle(repairOrderId)]);
    assert.ok(attempts.some(({ result }) => result.ok));
    const completed = await readFulfillment(repairOrderId);
    assertSettlement(done, completed, 1815);
    assert.equal(completed.order.shrineId, null);
    assert.equal((await settle(repairOrderId)).result.ok, true);
    assert.deepEqual(await readFulfillment(repairOrderId), completed);

    const reloaded = await fetch(buyerUrl, { headers: { Cookie: inThai(buyerCookie) } });
    assert.ok((await reloaded.text()).includes('งานเสร็จสมบูรณ์'));
    const foreign = await fetch(buyerUrl, { headers: { Cookie: inThai(outsiderCookie) } });
    assert.equal((await foreign.text()).includes('F06 private synthetic address'), false);
    console.log(JSON.stringify({ test: 'F06-AC-02', orderId: repairOrderId, code: completed.order.code,
      status: completed.order.status, payments: completed.payments.map(({ kind, amount }) => ({ kind, amount })),
      balanceOutcomes: attempts.map(({ result }) => result.ok) }));
  });

  await check('F06-AC-03 direct installation still completes with one owned shrine', async () => {
    assert.equal((await readFulfillment(orderId)).order.status, 'CONFIRMED');
    assert.equal((await fulfill(orderId)).result.ok, true);
    const done = await readFulfillment(orderId);
    const shrinesBefore = await db.shrine.count({ where: { userId: buyer.id } });
    assert.equal((await settle(orderId)).result.ok, true);
    const completed = await readFulfillment(orderId);
    assertSettlement(done, completed, done.order.total - done.order.deposit);
    assert.ok(completed.order.shrineId);
    const shrine = await db.shrine.findUniqueOrThrow({ where: { id: completed.order.shrineId } });
    assert.equal(shrine.userId, buyer.id);
    assert.equal((await settle(orderId)).result.ok, true);
    assert.deepEqual(await readFulfillment(orderId), completed);
    assert.equal(await db.shrine.count({ where: { userId: buyer.id } }), shrinesBefore + 1);
  });

  const requestInput = {
    type: 'REPAIR',
    description: 'F05 synthetic repair description',
    area: 'BKK',
    address: 'F05 synthetic private address',
    photoUrls: [],
  };
  const requestPage = '/request/new';
  const providerPage = '/provider?tab=requests';
  const readPage = async (route, cookie) => {
    const response = await fetch(base + route, { headers: { Cookie: cookie } });
    return response.text();
  };
  let requestId;
  const offer = (cookie, price, note) =>
    action('sendQuote', { requestId, price, note }, cookie, providerPage);

  await check('F05-AC-01 validates and persists an owned repair request', async () => {
    const before = await db.serviceRequest.count();
    assert.equal((await action('createRequest', requestInput, '', requestPage)).result.ok, false);
    assert.equal((await action('createRequest', { ...requestInput, description: 'short' }, buyerCookie, requestPage)).result.ok, false);
    assert.equal(await db.serviceRequest.count(), before);

    const created = await action('createRequest', requestInput, buyerCookie, requestPage);
    assert.equal(created.result.ok, true);
    requestId = created.result.data.requestId;
    const saved = await db.serviceRequest.findUniqueOrThrow({ where: { id: requestId } });
    assert.equal(saved.userId, buyer.id);
    assert.equal(saved.status, 'OPEN');
    for (const field of ['type', 'area', 'description', 'address']) {
      assert.equal(saved[field], requestInput[field]);
    }
    const html = await readPage('/requests/' + requestId, buyerCookie);
    assert.ok(html.includes(requestInput.description) && html.includes(requestInput.address));
    console.log(JSON.stringify({ test: 'F05-AC-01', requestId, status: saved.status }));
  });

  await check('F05-AC-02 persists two shops’ quotes and compares saved offers', async () => {
    const shopNote = 'F05 synthetic quote from first shop';
    const otherNote = 'F05 synthetic quote from second shop';
    const updatedNote = 'F05 synthetic updated quote from first shop';
    assert.equal((await offer(providerCookie, 2750, shopNote)).result.ok, true);
    assert.equal((await offer(otherProviderCookie, 3490, otherNote)).result.ok, true);
    const first = await db.quote.findUniqueOrThrow({
      where: { requestId_providerId: { requestId, providerId: shop.id } },
    });
    assert.equal(first.price, 2750);
    assert.equal((await offer(providerCookie, 2590, updatedNote)).result.ok, true);
    const rows = await db.quote.findMany({ where: { requestId }, orderBy: { price: 'asc' } });
    assert.deepEqual(rows.map(({ providerId, price, note, status }) => ({ providerId, price, note, status })), [
      { providerId: shop.id, price: 2590, note: updatedNote, status: 'SENT' },
      { providerId: otherShop.id, price: 3490, note: otherNote, status: 'SENT' },
    ]);
    assert.equal(rows[0].id, first.id);

    for (const [cookie, ownNote, competingNote] of [
      [providerCookie, updatedNote, otherNote],
      [otherProviderCookie, otherNote, updatedNote],
    ]) {
      const html = await readPage(providerPage, cookie);
      assert.ok(html.includes(requestInput.address) && html.includes(ownNote));
      assert.equal(html.includes(competingNote), false);
    }
    const html = await readPage('/requests/' + requestId, inThai(buyerCookie));
    for (const text of [shop.name, otherShop.name, updatedNote, otherNote, '2,590', '3,490', 'ราคาต่ำสุด']) {
      assert.ok(html.includes(text), 'Owner comparison is missing: ' + text);
    }
    console.log(JSON.stringify({ test: 'F05-AC-02', requestId, quotes: rows.map(({ id, price, status }) => ({ id, price, status })) }));
  });

  const quoteSnapshot = async () => ({
    quotes: await db.quote.findMany({ where: { requestId }, orderBy: { id: 'asc' } }),
    notifications: await db.notification.count({ where: { userId: buyer.id, kind: 'QUOTE' } }),
  });

  await check('F05-AC-03 denies forbidden reads and quote writes', async () => {
    const assertPrivateFieldsAbsent = async (route, cookie) => {
      const html = await readPage(route, cookie);
      for (const field of ['address', 'description']) {
        assert.equal(html.includes(requestInput[field]), false, 'Forbidden response contains request ' + field);
      }
    };
    const before = await quoteSnapshot();
    await assertPrivateFieldsAbsent('/requests/' + requestId, outsiderCookie);
    assert.equal((await offer(outsiderCookie, 2500, 'No shop')).result.ok, false);
    assert.equal((await offer(providerCookie, 1.5, 'Invalid price')).result.ok, false);
    try {
      await db.provider.update({ where: { id: otherShop.id }, data: { areas: '["NBI"]' } });
      await assertPrivateFieldsAbsent(providerPage, otherProviderCookie);
      assert.equal((await offer(otherProviderCookie, 2500, 'Outside area')).result.ok, false);

      await db.provider.update({ where: { id: otherShop.id }, data: { areas: '["BKK"]', status: 'PENDING' } });
      assert.equal((await offer(otherProviderCookie, 2500, 'Unverified shop')).result.ok, false);
      await assertPrivateFieldsAbsent(providerPage, otherProviderCookie);
    } finally {
      await db.provider.update({ where: { id: otherShop.id }, data: { areas: otherShop.areas, status: otherShop.status } });
    }
    assert.deepEqual(await quoteSnapshot(), before);
  });

  await check('F05-AC-04 closed requests leave the queue and reject quote changes', async () => {
    const before = await quoteSnapshot();
    const closed = await action('closeRequest', { requestId }, buyerCookie, '/requests/' + requestId);
    assert.equal(closed.result.ok, true);
    assert.equal((await db.serviceRequest.findUniqueOrThrow({ where: { id: requestId } })).status, 'CLOSED');
    assert.equal((await offer(providerCookie, 2400, 'Closed request')).result.ok, false);
    assert.equal((await readPage(providerPage, providerCookie)).includes(requestInput.description), false);
    assert.deepEqual(await quoteSnapshot(), before);
  });

  const accept = (quoteId, id, cookie = buyerCookie) =>
    action('acceptQuote', { quoteId }, cookie, '/requests/' + id);
  const createQuotedRequest = async (cookie = buyerCookie) => {
    const created = await action('createRequest', requestInput, cookie, requestPage);
    assert.equal(created.result.ok, true);
    const id = created.result.data.requestId;
    for (const [cookie, price] of [[providerCookie, 2593], [otherProviderCookie, 3491]]) {
      const sent = await action('sendQuote', { requestId: id, price }, cookie, providerPage);
      assert.equal(sent.result.ok, true);
    }
    const quotes = await db.quote.findMany({ where: { requestId: id }, orderBy: { price: 'asc' } });
    assert.equal(quotes.length, 2);
    return { id, quotes };
  };
  const selectedNotices = () => db.notification.findMany({
    where: { kind: 'QUOTE', userId: { in: [owner.id, users[3].id] } },
    orderBy: { id: 'asc' },
  });
  const readConversion = (id) => db.serviceRequest.findUniqueOrThrow({
    where: { id }, include: { quotes: { orderBy: { id: 'asc' } }, order: { include: { items: true, events: true } } },
  });
  const assertConversion = async (id, winner, result, noticesBefore) => {
    const saved = await readConversion(id);
    assert.equal(saved.status, 'ACCEPTED');
    assert.ok(saved.order);
    assert.equal(await db.order.count({ where: { requestId: id } }), 1);
    assert.equal(saved.order.id, result.data.orderId);
    assert.equal(saved.order.userId, buyer.id);
    assert.equal(saved.order.providerId, winner.providerId);
    assert.equal(saved.order.status, 'AWAITING_DEPOSIT');
    assert.equal(saved.order.total, winner.price);
    assert.equal(saved.order.deposit, Math.round(winner.price * 0.3));
    assert.deepEqual(saved.order.items.map(({ price }) => price), [winner.price]);
    assert.deepEqual(saved.order.events.map(({ byRole }) => byRole), ['CUSTOMER']);
    for (const quote of saved.quotes) {
      assert.equal(quote.status, quote.id === winner.id ? 'ACCEPTED' : 'DECLINED');
    }
    const previousIds = new Set(noticesBefore.map(({ id }) => id));
    const newNotices = (await selectedNotices()).filter(({ id }) => !previousIds.has(id));
    assert.deepEqual(newNotices.map(({ userId }) => userId), [
      winner.providerId === shop.id ? owner.id : users[3].id,
    ]);
    return saved.order;
  };

  await check('F05-AC-05 accepts the saved quote and reopens the priced order', async () => {
    const { id, quotes: [winner] } = await createQuotedRequest();
    const notices = await selectedNotices();
    const accepted = await accept(winner.id, id);
    assert.equal(accepted.result.ok, true);
    const order = await assertConversion(id, winner, accepted.result, notices);
    assert.equal(order.deposit, 778);
    const html = await readPage('/orders/' + order.id, buyerCookie);
    assert.ok(html.includes(order.code) && html.includes('2,593') && html.includes('778'));
    console.log(JSON.stringify({ test: 'F05-AC-05', requestId: id, quoteId: winner.id, orderId: order.id,
      code: order.code, total: order.total, deposit: order.deposit, status: order.status }));
  });

  await check('Default English across public, customer, provider and admin pages', async () => {
    for (const [route, cookie] of [
      ['/', ''], ['/login', 'saan_customer_locale=invalid'], ['/browse', ''],
      ['/orders', buyerCookie], ['/provider', providerCookie], ['/admin', adminCookie],
    ]) {
      const response = await fetch(base + route, { headers: { Cookie: cookie }, redirect: 'manual' });
      assert.equal(response.status, 200, route);
      const html = await response.text();
      assert.match(html, /<html[^>]*\blang="en"/, route);
      assert.ok(html.includes('Switch to Thai'), route);
    }
    assert.match(await readPage('/browse', 'saan_customer_locale=th'), /<html[^>]*\blang="th"/);
  });

  await check('F61-AC-02 localized request and quote pages preserve the owner and stored prices', async () => {
    const route = '/request/new?type=REPAIR';
    const setLanguage = async (value, cookie = '') => {
      const response = await fetch(base + '/browse', {
        method: 'POST',
        headers: {
          'Next-Action': actionId('saveCustomerLocale'),
          'Content-Type': 'text/plain;charset=UTF-8',
          Accept: 'text/x-component',
          Origin: base,
          ...(cookie ? { Cookie: cookie } : {}),
        },
        body: JSON.stringify([value]),
      });
      await response.text();
      assert.equal(response.status, 200, 'Language action must complete');
      return response.headers.getSetCookie().find((part) => part.startsWith('saan_customer_locale='));
    };
    const enPreference = await setLanguage('en');
    assert.match(enPreference ?? '', /^saan_customer_locale=en;/);
    assert.match(enPreference, /(?:^|;)\s*HttpOnly(?:;|$)/i);
    assert.equal(await setLanguage('unsupported'), undefined);
    const enCookie = enPreference.split(';')[0];
    const enBuyer = buyerCookie + '; ' + enCookie;
    const anonymous = await fetch(base + route, { headers: { Cookie: enCookie }, redirect: 'manual' });
    const returnLink = '/login?next=' + encodeURIComponent(route);
    const redirectEvidence = anonymous.headers.get('location') ?? await anonymous.clone().text();
    assert.ok(redirectEvidence.includes(returnLink), 'English login retains the exact request return path');
    await assertLoginRedirect(anonymous);
    assert.match(await readPage(returnLink, enCookie), /<html[^>]*\blang="en"/);
    const enForm = await readPage(route, enBuyer);
    assert.match(enForm, /<html[^>]*\blang="en"/);
    assert.ok(enForm.includes('Request a quote') && enForm.includes('Repair or restore'));
    const thPreference = await setLanguage('th', enBuyer);
    assert.match(thPreference ?? '', /^saan_customer_locale=th;/);
    const thBuyer = buyerCookie + '; ' + thPreference.split(';')[0];
    const thForm = await readPage(route, thBuyer);
    assert.match(thForm, /<html[^>]*\blang="th"/);
    assert.ok(thForm.includes('ขอใบเสนอราคา') && thForm.includes('ซ่อมและบูรณะ'));

    const { id, quotes: [winner, alternative] } = await createQuotedRequest(enBuyer);
    const detailsRoute = '/requests/' + id;
    const stored = await readConversion(id);
    const enDetails = await readPage(detailsRoute, enBuyer);
    const thDetails = await readPage(detailsRoute, thBuyer);
    for (const expected of ['2 quotes received', 'THB 2,593', 'THB 3,491', requestInput.description]) {
      assert.ok(enDetails.includes(expected), 'English quote comparison is missing: ' + expected);
    }
    for (const expected of ['ได้รับใบเสนอราคา 2 ใบ', '฿2,593', '฿3,491', requestInput.description]) {
      assert.ok(thDetails.includes(expected), 'Thai quote comparison is missing: ' + expected);
    }
    const foreignCookie = outsiderCookie + '; ' + enCookie;
    assert.equal((await readPage(detailsRoute, foreignCookie)).includes(requestInput.address), false);
    assert.equal((await accept(winner.id, id, foreignCookie)).result.ok, false);
    assert.deepEqual(await readConversion(id), stored, 'Locale and foreign access cannot change request or quote data');

    const notices = await selectedNotices();
    const accepted = await accept(winner.id, id, enBuyer);
    assert.equal(accepted.result.ok, true);
    const order = await assertConversion(id, winner, accepted.result, notices);
    const enSelected = await readPage(detailsRoute, enBuyer);
    assert.ok(enSelected.includes('You chose a shop') && enSelected.includes('View order'));
    const enOrder = await readPage('/orders/' + order.id, enBuyer);
    assert.match(enOrder, /<html[^>]*\blang="en"/);
    assert.ok(enOrder.includes('Track your job') && enOrder.includes(order.code));
    for (const [path, cookie, expected] of [
      ['/shops', '', 'Explore shrine shops'],
      ['/vows', buyerCookie, 'Vow journal'],
      ['/provider?tab=profile', providerCookie, 'Shop profile'],
      ['/admin', adminCookie, 'Admin dashboard'],
      ['/legal/privacy', '', 'Privacy'],
    ]) {
      const html = await readPage(path, [cookie, enCookie].filter(Boolean).join('; '));
      assert.match(html, /<html[^>]*\blang="en"/, path);
      assert.ok(html.includes(expected), path + ' is missing ' + expected);
    }
    const thOrder = await readPage('/orders/' + order.id, thBuyer);
    assert.match(thOrder, /<html[^>]*\blang="th"/);
    assert.ok(thOrder.includes('ติดตามงาน') && thOrder.includes(order.code));
    console.log(JSON.stringify({ test: 'F61-AC-02', status: order.status, quotePrices: [winner.price, alternative.price], deposit: order.deposit }));
  });

  await check('F05-AC-06 denies foreign, stale and repeated acceptances without writes', async () => {
    const { id, quotes: [quote, otherQuote] } = await createQuotedRequest();
    const before = await readConversion(id);
    const notices = await selectedNotices();
    for (const cookie of ['', outsiderCookie, providerCookie]) {
      assert.equal((await accept(quote.id, id, cookie)).result.ok, false);
    }
    await db.quote.update({ where: { id: quote.id }, data: { status: 'DECLINED' } });
    const declined = await readConversion(id);
    assert.equal((await accept(quote.id, id)).result.ok, false);
    assert.deepEqual(await readConversion(id), declined);
    await db.quote.update({ where: { id: quote.id }, data: { status: 'SENT' } });
    await db.provider.update({ where: { id: shop.id }, data: { status: 'PENDING' } });
    try {
      assert.equal((await accept(quote.id, id)).result.ok, false);
      assert.deepEqual(await readConversion(id), before);
      assert.deepEqual(await selectedNotices(), notices);
    } finally {
      await db.provider.update({ where: { id: shop.id }, data: { status: 'VERIFIED' } });
    }

    const closedQuote = await db.quote.findFirstOrThrow({ where: { requestId } });
    const closedBefore = await readConversion(requestId);
    assert.equal((await accept(closedQuote.id, requestId)).result.ok, false);
    assert.deepEqual(await readConversion(requestId), closedBefore);
    assert.deepEqual(await selectedNotices(), notices);

    const accepted = await accept(quote.id, id);
    assert.equal(accepted.result.ok, true);
    await assertConversion(id, quote, accepted.result, notices);
    const acceptedBefore = await readConversion(id);
    const acceptedNotices = await selectedNotices();
    for (const rejected of [quote, otherQuote]) {
      assert.equal((await accept(rejected.id, id)).result.ok, false);
    }
    assert.deepEqual(await readConversion(id), acceptedBefore);
    assert.deepEqual(await selectedNotices(), acceptedNotices);
  });

  await check('F05-AC-07 competing acceptances produce one structured winner', async () => {
    const { id, quotes } = await createQuotedRequest();
    const notices = await selectedNotices();
    const attempts = await Promise.all(quotes.map(({ id: quoteId }) => accept(quoteId, id)));
    const outcomes = attempts.map(({ result }) => result.ok);
    assert.equal(outcomes.filter(Boolean).length, 1);
    const winnerIndex = outcomes.indexOf(true);
    const order = await assertConversion(id, quotes[winnerIndex], attempts[winnerIndex].result, notices);
    console.log(JSON.stringify({ test: 'F05-AC-07', requestId: id, outcomes, orderId: order.id, total: order.total }));
  });

  await check('F05-AC-08 acceptance serializes with request closure and quote editing', async () => {
    const { id, quotes: [quote] } = await createQuotedRequest();
    const notices = await selectedNotices();
    const [acceptance, closure] = await Promise.all([
      accept(quote.id, id),
      action('closeRequest', { requestId: id }, buyerCookie, '/requests/' + id),
    ]);
    assert.notEqual(acceptance.result.ok, closure.result.ok);
    if (acceptance.result.ok) {
      await assertConversion(id, quote, acceptance.result, notices);
    } else {
      const saved = await readConversion(id);
      assert.equal(saved.status, 'CLOSED');
      assert.equal(saved.order, null);
      assert.ok(saved.quotes.every(({ status }) => status === 'SENT'));
      assert.deepEqual(await selectedNotices(), notices);
    }

    const { id: editId, quotes: [edited] } = await createQuotedRequest();
    const editNotices = await selectedNotices();
    const [accepted, edit] = await Promise.all([
      accept(edited.id, editId),
      action('sendQuote', { requestId: editId, price: 2717 }, providerCookie, providerPage),
    ]);
    assert.equal(accepted.result.ok, true);
    const expected = edit.result.ok ? 2717 : edited.price;
    const order = await assertConversion(editId, { ...edited, price: expected }, accepted.result, editNotices);
    const stored = await db.quote.findUniqueOrThrow({ where: { id: edited.id } });
    assert.equal(stored.price, order.total);
    console.log(JSON.stringify({ test: 'F05-AC-08', closureWon: closure.result.ok,
      editCommitted: edit.result.ok, acceptedTotal: order.total }));
  });

  await check('F09-AC-01 approval is admin-only and reaches the shop', async () => {
    const providerId = otherShop.id;
    const readProvider = () => db.provider.findUniqueOrThrow({ where: { id: providerId } });
    const notices = () => db.notification.findMany({
      where: { userId: otherShop.userId, kind: 'SYSTEM', href: '/provider' }, orderBy: { id: 'asc' },
    });
    await db.provider.update({ where: { id: providerId }, data: { status: 'PENDING' } });
    const pending = await readProvider();
    const beforeNotices = await notices();
    const setStatus = (status, cookie) =>
      action('setProviderStatus', { providerId, status }, cookie, '/admin');
    try {
      for (const cookie of ['', buyerCookie, providerCookie, otherProviderCookie]) {
        assert.equal((await setStatus('VERIFIED', cookie)).result.ok, false);
      }
      assert.equal((await setStatus('INVALID', adminCookie)).result.ok, false);
      assert.deepEqual(await readProvider(), pending);
      assert.deepEqual(await notices(), beforeNotices);
      const adminDashboard = await fetch(base + '/admin', { headers: { Cookie: adminCookie } });
      assert.equal(adminDashboard.status, 200);
      assert.ok((await adminDashboard.text()).includes(pending.name));
      assert.equal((await setStatus('VERIFIED', adminCookie)).result.ok, true);
      assert.equal((await readProvider()).status, 'VERIFIED');
      const added = (await notices()).filter(({ id }) => !beforeNotices.some((notice) => notice.id === id));
      assert.equal(added.length, 1);
      const shopPage = await fetch(base + '/provider', { headers: { Cookie: inThai(otherProviderCookie) } });
      const html = await shopPage.text();
      assert.ok(html.includes(pending.name) && html.includes('ดูหน้าร้านที่ลูกค้าเห็น'));
      console.log(JSON.stringify({ test: 'F09-AC-01', providerId, status: 'VERIFIED',
        deniedRoles: 4, newNotices: added.length }));
    } finally {
      const current = await readProvider();
      if (current.status !== otherShop.status) {
        await db.provider.update({ where: { id: providerId }, data: { status: otherShop.status } });
      }
    }
  });

  await check('F09-AC-02 admin operations reconcile mock journal and protect private views', async () => {
    const age = new Date(Date.now() - 60 * 60_000);
    const scenarios = [
      { status: 'ACTION_REQUIRED', kind: 'REFUND', amountMinor: 33000, entersQueue: true },
      { status: 'UNKNOWN', kind: 'PAYMENT_DEPOSIT', amountMinor: 41000, entersQueue: true },
      { status: 'PENDING', kind: 'PAYMENT_DEPOSIT', amountMinor: 47000, createdAt: age, entersQueue: true },
      { status: 'PENDING', kind: 'PAYMENT_DEPOSIT', amountMinor: 49000, entersQueue: false },
      { status: 'SUCCEEDED', kind: 'PAYMENT_DEPOSIT', amountMinor: 33000, entersQueue: false },
    ];
    const fixtures = [];
    for (const { entersQueue, ...journal } of scenarios) {
      const id = await communicationFixture();
      const order = await db.order.findUniqueOrThrow({ where: { id } });
      const reference = 'F09-SYNTHETIC-' + order.code;
      if (journal.kind === 'REFUND') {
        await db.order.update({ where: { id }, data: { status: 'CANCELLED' } });
        await db.payment.create({ data: {
          orderId: id, kind: 'DEPOSIT', amount: 330, method: 'PROMPTPAY', status: 'PAID', gateway: 'mock',
          gatewayRef: reference,
        } });
      }
      const operation = await db.moneyOperation.create({ data: {
        ...journal, key: reference, gatewayRef: reference, orderId: id, requestedBy: buyer.id, gateway: 'mock',
      } });
      fixtures.push({ code: order.code, reference, entersQueue, operation });
    }

    const financeRoute = '/admin/finance';
    const operationsRoute = '/admin/operations';
    const page = (route, cookie) => fetch(base + route, { headers: { Cookie: inThai(cookie) }, redirect: 'manual' });
    const financeResponse = await page(financeRoute, adminCookie);
    const operationsResponse = await page(operationsRoute, adminCookie);
    assert.equal(financeResponse.status, 200);
    assert.equal(operationsResponse.status, 200);
    const finance = (await financeResponse.text()).replaceAll('<!-- -->', '');
    const operations = await operationsResponse.text();
    assert.ok(finance.includes('โหมดทดสอบ') && finance.includes('ยอดที่ต้องคืน'));
    assert.ok(operations.includes('รอผลเกิน 30 นาที') && operations.includes('ยังยืนยันผลไม่ได้'));
    const checkCount = (html, expected) => {
      const heading = html.replaceAll('<!-- -->', '').match(/\((\d+) รายการรอตรวจผลหรือดำเนินการ\)/);
      assert.equal(Number(heading?.[1]), expected, 'Operations heading must include overdue items');
    };
    const immediate = await db.moneyOperation.count({where:{status:{in:['UNKNOWN','ACTION_REQUIRED']}}});
    const overdue = await db.moneyOperation.count({where:{
      status:{in:['PENDING','PROCESSING']}, createdAt:{lt:new Date(Date.now()-30*60_000)},
    }});
    checkCount(operations, immediate + overdue);
    const labels = {
      ACTION_REQUIRED: 'ต้องตรวจสอบขั้นตอนคืนเงิน ยังไม่ได้ส่งคำสั่ง',
      UNKNOWN: 'รอตรวจสอบผล',
      PENDING: 'รอดำเนินการ',
      SUCCEEDED: 'สำเร็จ',
    };
    for (const { code, reference, entersQueue, operation } of fixtures) {
      const kind = operation.kind === 'REFUND' ? 'คืนเงิน' : 'รับมัดจำ';
      const amount = '฿' + (operation.amountMinor / 100);
      assert.ok(finance.includes(code) && finance.includes(reference));
      assert.ok(finance.includes(kind + ' · ' + amount + ' · ' + labels[operation.status]));
      assert.equal(operations.includes(code), entersQueue);
      if (entersQueue) assert.ok(operations.includes(code + ' · ' + kind + ' · ' + amount));
    }
    for (const cookie of [buyerCookie, providerCookie, outsiderCookie]) {
      for (const route of [financeRoute, operationsRoute]) {
        const response = await page(route, cookie);
        const html = await response.text();
        for (const { code, reference } of fixtures) {
          assert.equal(html.includes(code), false);
          assert.equal(html.includes(reference), false);
        }
        if ([303, 307, 308].includes(response.status)) {
          assert.equal(response.headers.get('location'), '/');
        } else {
          assert.equal(response.status, 200);
          assert.match(html, /NEXT_REDIRECT;replace;\/;|url=\/(?:["'])/);
        }
      }
    }
    for (const { operation } of fixtures) {
      assert.deepEqual(await db.moneyOperation.findUnique({ where: { id: operation.id } }), operation);
    }
    const fourth = fixtures[3].operation;
    await db.moneyOperation.update({where:{id:fourth.id},data:{createdAt:age}});
    const aged = await (await page(operationsRoute, adminCookie)).text();
    checkCount(aged, immediate + overdue + 1);
    assert.ok(aged.includes(fixtures[3].code) && !aged.includes(fixtures[4].code));
    console.log(JSON.stringify({test:'Quevo-07', before:immediate+overdue, after:immediate+overdue+1, successExcluded:true}));
    console.log(JSON.stringify({ test: 'F09-AC-02', queue: fixtures.map(({ code, entersQueue, operation }) => ({
      code, entersQueue, status: operation.status, amountMinor: operation.amountMinor,
    })) }));
  });

  await check('HTTP-09 logout deletes session and replayed cookie is denied',async()=>{
    const token=decodeURIComponent(buyerCookie.split('=')[1]);
    assert.equal((await action('logout',undefined,buyerCookie,'/account')).result.ok,true);
    assert.equal(await db.session.findUnique({where:{token}}),null);
    const r=await fetch(base+`/orders/${orderId}`,{headers:{Cookie:buyerCookie},redirect:'manual'});
    await assertLoginRedirect(r);
  });
  console.log(`RESULT ${results.length} passed, 0 failed, 0 skipped`);
} catch(error) {
  results.push({id:'execution',result:'FAIL',error:String(error.message)});
  console.error(`FAIL ${error.message}`); process.exitCode=1;
} finally {
  child.kill();
  await new Promise(resolve=>{if(child.exitCode!==null)return resolve();child.once('exit',resolve);setTimeout(resolve,5000)});
  await db.$disconnect();
  // The raw server log may contain test-code values: retain only a summary.
  const report={checkedAt:new Date().toISOString(),baseURL:base,isolatedDatabase:database,
    buildManifestHash:(await import('node:crypto')).createHash('sha256').update(JSON.stringify(manifest)).digest('hex'),
    sourceIdentity:execFileSync('git',['rev-parse','HEAD'],{cwd:root,encoding:'utf8'}).trim(),
    sourceFiles:Object.fromEntries(['next.config.ts','postcss.config.mjs','package.json','package-lock.json',
      'docs/coursework/check-http.mjs','src/server/actions/customer.ts','src/server/actions/auth.ts','src/server/actions/orders.ts','src/server/actions/provider.ts',
      'src/server/auth.ts','src/server/queries.ts','src/server/provider-order-service.ts','prisma/schema.prisma']
      .filter(name=>existsSync(path.join(root,name))).map(name=>[name,
        createHash('sha256').update(readFileSync(path.join(root,name))).digest('hex')])),
    transport:'Real built Next.js actions and pages; action IDs resolved from this build only',
    paymentProvider:'mock',results,serverStarted:log.includes('Ready'),
    diagnosticErrors:log.split('\n').filter(line=>/Error:|error:|PrismaClient|Invalid|digest:/.test(line)).map(line=>line.replace(/\b\d{6}\b/g,'[redacted]')).slice(-12),
    limitations:['No browser UI execution claimed','No real money or SMS','No teammate execution claimed']};
  writeFileSync(path.join(root,process.env.COURSEWORK_HTTP_REPORT ?? `docs/coursework/evidence/http-${stamp}.json`),JSON.stringify(report,null,2));
}
