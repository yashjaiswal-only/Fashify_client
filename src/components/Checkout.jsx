import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { PayPalButton } from "react-paypal-button-v2"
import styled from "styled-components"
import { mobile } from "../responsive"
import { finishPaypal, orderWithCash, startPaypal, wasPaid } from "../redux/apiCalls"
import { loadPaypal } from "../paypalSdk"

//redrawing this would reload PayPal's buttons , so it only draws once
const PayPal=memo(PayPalButton);

const Checkout = ({onClose}) => {
    const cart=useSelector(state=>state.cart);
    const user=useSelector(state=>state.user.currentUser);
    const [clientId,setClientId]=useState(null);    //null while loading , '' when the shop has no PayPal
    const [paypalFailed,setPaypalFailed]=useState(false);
    const [tries,setTries]=useState(0);
    const [message,setMessage]=useState('');
    const [busy,setBusy]=useState(false);
    const dispatch=useDispatch();
    const navigate=useNavigate();
    const latest=useRef();
    latest.current={cart,user};

    useEffect(()=>{
        let open=true;
        setPaypalFailed(false);
        loadPaypal()
            .then(id=>{ if(open) setClientId(id); })
            .catch(()=>{ if(open) setPaypalFailed(true); });
        return ()=>{ open=false; }
    },[tries])

    const payCash=async()=>{
        setBusy(true);
        setMessage('');
        try{
            await orderWithCash(dispatch,user,cart);
            navigate('/orders');
        }
        catch(err){
            setMessage(err.message);
            setBusy(false);
        }
    }

    const createOrder=useCallback(async()=>{
        setMessage('');
        const {user,cart}=latest.current;
        try{ return await startPaypal(user,cart); }
        catch(err){ setMessage(err.message); throw err; }
    },[])

    const onApprove=useCallback(async(data)=>{
        setBusy(true);
        try{
            await finishPaypal(dispatch,latest.current.user,data.orderID);
            navigate('/orders');
        }
        catch(err){
            setMessage(err.message);
            setBusy(false);
        }
    },[dispatch,navigate])

    const onCancel=useCallback(async(data)=>{
        try{
            if(data && data.orderID && await wasPaid(dispatch,latest.current.user,data.orderID)) return navigate('/orders');
            setMessage('Payment cancelled. You have not been charged.');
        }
        catch(err){ setMessage('We could not check this payment. Please look at Your Orders before paying again.'); }
    },[dispatch,navigate])
    //keep a more exact message if there is one already
    const onError=useCallback(()=>setMessage(old=>old || 'PayPal could not complete this payment. Please try again or pay on delivery.'),[])
    const options=useMemo(()=>({clientId,currency:'USD'}),[clientId]);

  return (
    <Overlay>
        <Close onClick={onClose} disabled={busy}>Cancel Payment</Close>
        {message && <Message role="alert">{message}</Message>}
        {busy && <Message role="status">Placing your order, please wait...</Message>}
        <Cash onClick={payCash} disabled={busy}>Make Payment On Delivery</Cash>
        {clientId===null && !paypalFailed && <Message role="status">Loading PayPal...</Message>}
        {paypalFailed && 
            <>
                <Message role="alert">PayPal could not load. An ad blocker or a slow connection can cause this.</Message>
                <Retry onClick={()=>setTries(n=>n+1)} disabled={busy}>Try PayPal again</Retry>
            </>
        }
        {clientId && 
            <PayPalBox hidden={busy}>
                <PayPal options={options} createOrder={createOrder} onApprove={onApprove} onCancel={onCancel} onError={onError}/>
            </PayPalBox>
        }
    </Overlay>
  )
}

const Overlay=styled.div`
    width:100vw;
    height:100vh;
    background-color:rgba(255,255,255,0.95);
    z-index:950;
    display:flex;
    align-items:center;
    flex-direction:column;
    box-sizing:border-box;
    padding:20vh 1rem 2rem;
    overflow-y:auto;
    position:fixed;
    top:0;
    left:0;
    ${mobile`padding-top:15vh;`}
`
const Close=styled.button`
    margin:1rem;
    padding:1rem;
    border:0.3rem solid black;
    background:none;
    font-weight:600;
    font-size:1rem;
    border-radius:1rem;
    cursor:pointer;
`
const Cash=styled.button`
    font-size:1rem;
    padding:0.5rem 2rem;
    margin:1rem;
    cursor:pointer;
    background-color:black;
    color:white;
    &:disabled{ opacity:0.5; }
`
const Retry=styled.button`
    padding:0.5rem 1.5rem;
    border:1px solid black;
    background:none;
    font-size:1rem;
    cursor:pointer;
`
const Message=styled.p`
    margin:0.5rem;
    max-width:26rem;
    text-align:center;
    font-weight:600;
    color:${props=>props.role==='alert'?'#b00020':'#333'};
`
const PayPalBox=styled.div`
    width:100%;
    max-width:300px;
`

export default Checkout
