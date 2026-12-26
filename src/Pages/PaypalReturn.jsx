import { useEffect, useRef, useState } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useNavigate, useSearchParams } from "react-router-dom"
import styled from "styled-components"
import { finishPaypal } from "../redux/apiCalls"

//PayPal opens this page with ?token= when it can't hand the payment back to the checkout
const PaypalReturn = () => {
    const [params]=useSearchParams();
    const paypalId=params.get('token');
    const user=useSelector(state=>state.user.currentUser);
    const [message,setMessage]=useState('');
    const dispatch=useDispatch();
    const navigate=useNavigate();
    const started=useRef(false);

    useEffect(()=>{
        if(!user || !paypalId || started.current) return ;
        started.current=true;   //once is enough
        finishPaypal(dispatch,user,paypalId)
            .then(()=>navigate('/orders',{replace:true}))
            .catch(err=>setMessage(err.message));
    },[user,paypalId,dispatch,navigate])

    if(!paypalId) return <Box><p>There is no payment to finish here.</p><Link to="/cart">Go to your cart</Link></Box>
    if(!user) return <Box><p>Please sign in to finish your payment. You have not been charged yet.</p><Link to="/login" state={{next:`/paypal/return?token=${encodeURIComponent(paypalId)}`}}>Sign in</Link></Box>
    if(message) return <Box><p role="alert">{message}</p><Link to="/cart">Go to your cart</Link></Box>
    return <Box><p role="status">Finishing your payment, please wait...</p></Box>
}

const Box=styled.div`
    max-width:30rem;
    margin:0 auto;
    padding:15vh 1rem;
    text-align:center;
    font-weight:600;
`

export default PaypalReturn
