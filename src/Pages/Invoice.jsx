import { useEffect } from "react"
import { useDispatch, useSelector } from "react-redux"
import { Link, useParams } from "react-router-dom"
import styled from "styled-components"
import { mobile } from "../responsive"
import { getAddress, getOrderDate, getPayment, showDate } from "../orderInfo"
import { loadOrders } from "../redux/apiCalls"

const money=amount=>`$ ${Number(amount).toFixed(2)}`;

const Invoice = () => {
    const {id}=useParams();
    const order=useSelector(state=>state.order.orders.find(o=>o._id===id));
    const user=useSelector(state=>state.user.currentUser);
    const dispatch=useDispatch();

    useEffect(()=>{
        window.scrollTo(0,0);
        if(user) loadOrders(dispatch,user);
    },[dispatch,user])

    //browsers offer the page title as the name of the saved PDF
    useEffect(()=>{
        const title=document.title;
        document.title=`Fashify invoice ${id}`;
        return ()=>{ document.title=title; }
    },[id])

    if(!order) return (
        <Page>
            <p>We could not find this order.</p>
            <Link to="/orders">Go to your orders</Link>
        </Page>
    )
    const address=getAddress(order.address);

  return (
    <Page>
        <Actions>
            <Link to="/orders">Back to your orders</Link>
            <Print onClick={()=>window.print()}>Print or save as PDF</Print>
        </Actions>
        <Head>
            <h1>Fashify</h1>
            <div>
                <h2>Invoice</h2>
                <div>Order {order._id}</div>
                <div>{showDate(getOrderDate(order))}</div>
            </div>
        </Head>
        <Parties>
            <div>
                <h3>Deliver to</h3>
                {user && <div>{user.name}</div>}
                {address.length?address.map((line,i)=><div key={i}>{line}</div>):<div>No address saved</div>}
            </div>
            <div>
                <h3>Payment</h3>
                <div>{getPayment(order)}</div>
            </div>
        </Parties>
        <Table>
            <thead>
                <tr><th>Item</th><th>Price</th><th>Qty</th><th>Amount</th></tr>
            </thead>
            <tbody>
                {order.products.map((p,i)=>(
                    <tr key={p._id || i}>
                        <td>{p.title}<Choice>{[p.color,p.size].filter(Boolean).join(', ')}</Choice></td>
                        <td>{money(p.price)}</td>
                        <td>{p.quantity}</td>
                        <td>{money(p.price*p.quantity)}</td>
                    </tr>
                ))}
            </tbody>
            <tfoot>
                <tr><th colSpan="3">Shipping</th><td>Free</td></tr>
                <tr><th colSpan="3">Total</th><td><b>{money(order.amount)}</b></td></tr>
            </tfoot>
        </Table>
        <Note>Fashify is a demo shop. This is not a tax invoice.</Note>
    </Page>
  )
}

const Page=styled.div`
    max-width:800px;
    margin:0 auto;
    padding:2rem;
    ${mobile`padding:1rem;`}
    @media print{ padding:0; }
`
const Actions=styled.div`
    display:flex;
    justify-content:space-between;
    align-items:center;
    margin-bottom:2rem;
    @media print{ display:none; }
`
const Print=styled.button`
    padding:0.6rem 1rem;
    border:none;
    background-color:black;
    color:white;
    font-size:1rem;
    cursor:pointer;
`
const Head=styled.div`
    display:flex;
    justify-content:space-between;
    align-items:flex-start;
    gap:1rem;
    padding-bottom:1rem;
    border-bottom:2px solid teal;
    h1,h2{ margin:0; }
    > div{ text-align:right; overflow-wrap:anywhere; }
`
const Parties=styled.div`
    display:flex;
    justify-content:space-between;
    gap:2rem;
    margin:1.5rem 0;
    h3{ margin:0 0 0.4rem; font-size:1rem; }
`
const Table=styled.table`
    width:100%;
    border-collapse:collapse;
    th,td{ padding:0.6rem 0.3rem; border-bottom:1px solid #ddd; text-align:right; vertical-align:top; }
    thead th:first-child,td:first-child:not(:last-child){ text-align:left; }
`
const Choice=styled.div`
    color:#666;
    font-size:0.9rem;
    text-transform:capitalize;
`
const Note=styled.p`
    margin-top:2rem;
    color:#666;
    font-size:0.9rem;
`

export default Invoice
