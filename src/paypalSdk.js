import axios from "axios"

let idRequest=null;
let sdkRequest=null;

//the backend can be slow on its first call , so the cart asks early and checkout reuses the answer
export const getPaypalId=()=>{
    if(!idRequest){
        idRequest=axios.get(process.env.REACT_APP_BASE_URL+'/config/paypal',{timeout:30000}).then(res=>res.data || '');
        //ask again next time if it failed or PayPal was off
        idRequest.then(id=>{ if(!id) idRequest=null; },()=>{ idRequest=null; });
    }
    return idRequest;
}

const addScript=(clientId)=>new Promise((resolve,reject)=>{
    const script=document.createElement('script');
    script.src=`https://www.paypal.com/sdk/js?client-id=${encodeURIComponent(clientId)}&currency=USD`;
    script.async=true;
    script.onload=()=>window.paypal?resolve():reject(new Error('PayPal did not start'));
    script.onerror=()=>{ script.remove(); reject(new Error('PayPal was blocked or could not load')); };
    document.body.appendChild(script);
})

//gives the client id once PayPal's buttons can be drawn , or '' when the shop has no PayPal
export const loadPaypal=async()=>{
    const clientId=await getPaypalId();
    if(!clientId || window.paypal) return clientId;
    if(!sdkRequest){
        sdkRequest=addScript(clientId);
        sdkRequest.catch(()=>{ sdkRequest=null; });
    }
    await sdkRequest;
    return clientId;
}
