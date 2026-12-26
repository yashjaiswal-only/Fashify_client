import axios from "axios"
import { memo, useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { useNavigate } from "react-router-dom"
import { PayPalButton } from "react-paypal-button-v2"
import styled from "styled-components"
import { mobile } from "../responsive"
import { finishPaypal, orderWithCash, startPaypal } from "../redux/apiCalls"

//redrawing this would reload PayPal's buttons , so it only draws once
const PayPal=memo(PayPalButton);

const Checkout = ({onClose}) => {
    const cart=useSelector(state=>state.cart);
    const user=useSelector(state=>state.user.currentUser);
    const [clientId,setClientId]=useState(null);    //null while asking , '' when PayPal is not available
    const [message,setMessage]=useState('');
    const [busy,setBusy]=useState(false);
    const dispatch=useDispatch();
    const navigate=useNavigate();
    const latest=useRef();
    latest.current={cart,user};

    useEffect(()=>{
        let open=true;
        axios.get(process.env.REACT_APP_BASE_URL+'/config/paypal')
            .then(res=>{ if(open) setClientId(res.data || ''); })
            .catch(()=>{ if(open) setClientId(''); });
        return ()=>{ open=false; }
    },[])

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

    const onCancel=useCallback(()=>setMessage('Payment cancelled. You have not been charged.'),[])
    //keep a more exact message if there is one already
    const onError=useCallback(()=>setMessage(old=>old || 'PayPal could not complete this payment. Please try again or pay on delivery.'),[])
    const options=useMemo(()=>({clientId,currency:'USD'}),[clientId]);

  return (
    <Overlay>
        <Close onClick={onClose} disabled={busy}>Cancel Payment</Close>
        {message && <Message role="alert">{message}</Message>}
        {busy && <Message role="status">Placing your order, please wait...</Message>}
        <Cash onClick={payCash} disabled={busy}>Make Payment On Delivery</Cash>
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
