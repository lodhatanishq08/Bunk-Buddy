// Local integration fixture only. Not imported by the application or used in deployments.
// Run with node scripts/auth-fixture.mjs. It listens on loopback, never on the network.
import { createServer } from 'node:http';
const users = {
  'alice@fixture.invalid': { id:'11111111-1111-4111-8111-111111111111', email:'alice@fixture.invalid', username:'alice', is_owner:true },
  'bob@fixture.invalid': { id:'22222222-2222-4222-8222-222222222222', email:'bob@fixture.invalid', username:'bob', is_owner:false },
};
const jwt = user => [Buffer.from(JSON.stringify({alg:'HS256',typ:'JWT'})).toString('base64url'),Buffer.from(JSON.stringify({sub:user.id,role:'authenticated',exp:Math.floor(Date.now()/1000)+3600})).toString('base64url'),'local-fixture-only'].join('.');
const fromToken = req => {
  try {const claim=JSON.parse(Buffer.from(req.headers.authorization.split('.')[1],'base64url').toString());return Object.values(users).find(u=>u.id===claim.sub);}
  catch{return null;}
};
const server = createServer(async(req,res)=>{
  const url=new URL(req.url,'http://127.0.0.1:54329');
  let text='';for await(const chunk of req)text+=chunk;
  const body=text?JSON.parse(text):{};
  res.setHeader('Content-Type','application/json');
  const send=(value,status=200)=>{res.statusCode=status;res.end(JSON.stringify(value));};
  if(url.pathname==='/rest/v1/rpc/allow_login_attempt')return send(true);
  if(url.pathname==='/rest/v1/profiles'){
    const name=url.searchParams.get('username')?.replace('eq.','');
    const id=url.searchParams.get('id')?.replace('eq.','');
    const user=Object.values(users).find(u=>name?u.username===name:u.id===id);
    return send(user?[user]:[]);
  }
  if(url.pathname==='/auth/v1/token'){
    const user=users[body.email];
    if(!user||body.password!=='LocalFixture123!')return send({msg:'Invalid login credentials',error_code:'invalid_credentials'},400);
    return send({access_token:jwt(user),refresh_token:'fixture-refresh',expires_in:3600,token_type:'bearer',user:{...user,aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{},created_at:new Date().toISOString()}});
  }
  if(url.pathname==='/auth/v1/user'){
    const user=fromToken(req);return user?send({...user,aud:'authenticated',role:'authenticated',app_metadata:{},user_metadata:{}}):send({msg:'Unauthorized'},401);
  }
  if(url.pathname==='/auth/v1/logout')return send({});
  return send({error:'Unknown fixture endpoint'},404);
});
server.listen(54329,'127.0.0.1',()=>console.log('Local auth fixture listening on 54329 (synthetic accounts only).'));
