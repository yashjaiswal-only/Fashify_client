import axios from "axios";
import { publicRequest, userRequest } from "../requestMethod";
import { addProduct, clearCart, createCart } from "./cartRedux";
import { createList, updateList } from "./listRedux";
import { addOrder,createOrder } from "./orderRedux";
import { authStarts, loginFailure, loginStart, loginSuccess,updateUser } from "./userRedux"
// const user1=JSON.parse(JSON.parse(localStorage.getItem('persist:root')).user).currentUser;
// console.log(process.env.REACT_APP_BASE_URL+'/api/user');
const BASE_URL=process.env.REACT_APP_BASE_URL;

export const editUser= async (dispatch,updatedUser,userId,accessToken)=>{//just api calling no redux involve
    try{
        // const res=await userRequest.put('/users/'+id,user)   - waste
        const body=updatedUser;
        const config={
            headers:{
                'token': `Bearer ${accessToken}`
            }
        }
        const url=BASE_URL+`/users/${userId}`;
        await axios.put(url,body,config)
        .then(res=>{
            // console.log(res);
            dispatch(updateUser({...res.data,accessToken}));  //keep the token , else user is logged out
        })
        .catch(err=>console.log(err))
    }
    catch(err){
        console.log(err)
    }
}

export const login= async (dispatch,user)=>{
    dispatch(loginStart());
    try{
        // console.log(user);
        const res=await publicRequest.post('/auth/login',user)
        // console.log(res);
        
        const config={
            headers:{
                'token': `Bearer ${res.data.accessToken}`
            }
        }

        //CART
        var usercart;
        var url=BASE_URL+`/carts/find/${res.data._id}`;
        await axios.get(url,config)
        .then(res=>{
            usercart=res;
        })
        .catch(err=>console.log(err)) //response thoda baad me aata hai
        if(usercart.data===null){
            console.log('no previous cart')
            const body={
                userId:res.data._id,
                // products:[]  //no product array was created initially 
            }
            const url2=BASE_URL+`/carts/${res.data._id}`;
            await axios.post(url2,body,config)
            .then(res=>{
                usercart=res
                // console.log(res);
                // console.log('card created')
            })
            .catch(err=>{console.log(err);  })
        }
        dispatch(createCart(usercart.data));

        //LIST
        var userlist;
        url=BASE_URL+`/wishlist/find/${res.data._id}`;
        await axios.get(url,config)
        .then(res=>{
            userlist=res;
        })
        .catch(err=>console.log(err))
        if(userlist.data===null){    //create a list at database
            console.log('no previous wishlist');
            const body={
                userId:res.data._id,
                // products:[]
            }
            const url2=BASE_URL+`/wishlist/${res.data._id}`;
            await axios.post(url2,body,config)
            .then(res=>{
                userlist=res
                // console.log(res);
                // console.log('wishlist created')
            })
            .catch(err=>{console.log(err);  })
        }
        dispatch(createList(userlist.data));
        
        //ORDERS
        var orderslist;
        url=BASE_URL+`/orders/find/${res.data._id}`;
        await axios.get(url,config)
        .then(res=>{
            orderslist=res;
        })
        .catch(err=>console.log(err))
        dispatch(createOrder(orderslist.data));
        
        await dispatch(loginSuccess(res.data))

        // console.log('loginSuccess');
        return res;
    }
    catch(err){
        dispatch(loginFailure());
        console.log(err)
    }
}

export const register= async (dispatch,user)=>{//just api calling no redux involve
    dispatch(loginStart());
    try{
        const res=await publicRequest.post('/auth/register',user)
        dispatch(authStarts());  //stop the loader
        //we can't have auth token here , so login is required after registering
        return res;
    }
    catch(err){
        dispatch(loginFailure());
        console.log(err)
    }
}

export const userAvailable= async (username)=>{//just api calling no redux involve
    try{
        const res=await publicRequest.post('/auth/find',{username})
        // console.log(res);
        return res;
    }
    catch(err){
        console.log(err)
    }
}

//cart schema is {userId,product[productId,quantity of each product]}
export const addToCart= async (dispatch,userId,products,updatedtotal,accessToken)=>{
    // console.log('add to cart')
    // console.log(products)   //updated products
    try {
        const body={products:products,total:updatedtotal};
        const config={
            headers:{
                'token': `Bearer ${accessToken}`
            }
        }
        const url=BASE_URL+`/carts/${userId}`;
        await axios.put(url,body,config)
        .then(res=>{
            dispatch(addProduct({products:products,total:updatedtotal}));
        })
        .catch(err=>{console.log(err);  })

        // const res=await userRequest.put('/carts/'+userId,);
    } catch (err) {
        console.log(err)        
    }
}

export const addToList = async (dispatch , userId,newProducts,accessToken)=>{
    try {
        var userlist;

        const config={
            headers:{
                'token': `Bearer ${accessToken}`
            }
        }
        // console.log('list available')
        // console.log(newProducts);
        const body={
            products:newProducts,
        }
        const url2=BASE_URL+`/wishlist/${userId}`;
        await axios.put(url2,body,config)
        .then(res=>{
            userlist=res ;
        })
        .catch(err=>{console.log(err);  })
        dispatch(updateList(newProducts));
        
    } catch (err) {
        console.log(err)
    }
}

export const deleteFromList= async (dispatch,userId,products,accessToken)=>{
    try {
        //  token at userrequest doesn't updates on time
        const body={products:products};
        const config={
            headers:{
                'token': `Bearer ${accessToken}`
            }
        }
        const url=BASE_URL+`/wishlist/${userId}`;
        await axios.put(url,body,config)
        .then(res=>{
            dispatch(updateList(products));
        })
        .catch(err=>{console.log(err);  })

    } catch (err) {
        console.log(err)        
    }
}

const withToken=user=>({headers:{'token':`Bearer ${user.accessToken}`}});

//get the newest orders , and keep showing the ones we have if that fails
export const loadOrders=async(dispatch,user)=>{
    try{
        const res=await axios.get(BASE_URL+`/orders/find/${user._id}`,withToken(user));
        dispatch(createOrder(res.data));
    }
    catch(err){ console.log(err.message); }
}

export const cartTotal=products=>products.reduce((sum,p)=>sum+Math.round(p.price*100)*p.quantity,0)/100;

//show a cart change at once and save it behind . saves go one after another , so quick clicks can't overtake each other
let saving=Promise.resolve();
export const changeCart=(dispatch,user,products)=>{
    const total=cartTotal(products);
    const url=BASE_URL+`/carts/${user._id}`;
    dispatch(addProduct({products,total}));
    saving=saving
        .then(()=>axios.put(url,{products,total},withToken(user)))
        .catch(async()=>{   //not saved , so show what the shop really has
            const res=await axios.get(BASE_URL+`/carts/find/${user._id}`,withToken(user));
            if(res.data) dispatch(addProduct({products:res.data.products,total:res.data.total}));
        })
        .catch(()=>{});
}

//turn a failed request into a message for the shopper
const explain=err=>{
    if(err.response && [401,403].includes(err.response.status)) return new Error('Please log in again to place your order.');
    const text=err.response && err.response.data && err.response.data.message;
    return new Error(text || 'We could not reach the shop. Please check your connection and try again.');
}

const orderBody=cart=>({
    products:cart.products.map(({productId,size,color,quantity})=>({productId,size,color,quantity})),
    amount:cartTotal(cart.products),
});

//the shop empties the saved cart itself , only after the order is safe
const ordered=(dispatch,order)=>{
    dispatch(addOrder(order));
    dispatch(clearCart());
}

export const orderWithCash=async(dispatch,user,cart)=>{
    try{
        await saving;
        const res=await axios.post(BASE_URL+`/orders/${user._id}`,orderBody(cart),withToken(user));
        ordered(dispatch,res.data);
    }
    catch(err){ throw explain(err); }
}

export const startPaypal=async(user,cart)=>{
    try{
        await saving;
        const res=await axios.post(BASE_URL+`/orders/${user._id}/paypal`,orderBody(cart),withToken(user));
        return res.data.id;
    }
    catch(err){ throw explain(err); }
}

//PayPal's window can finish the payment by itself , so look before calling it cancelled
export const wasPaid=async(dispatch,user,paypalId)=>{
    const res=await axios.get(BASE_URL+`/orders/find/${user._id}`,withToken(user));
    if(!res.data.some(order=>order.paypalOrderId===paypalId)) return false;
    dispatch(createOrder(res.data));
    dispatch(clearCart());
    return true;
}

export const finishPaypal=async(dispatch,user,paypalId)=>{
    const url=BASE_URL+`/orders/${user._id}/paypal/${encodeURIComponent(paypalId)}/capture`;
    for(let attempt=1;;attempt++){
        try{
            const res=await axios.post(url,{},withToken(user));
            return ordered(dispatch,res.data);
        }
        catch(err){
            const lost=!err.response || err.response.status>=500;   //may have been paid , asking again is safe
            if(!lost) throw explain(err);
            if(attempt===3) throw new Error(`We could not confirm your payment. Please don't pay again, and contact us with this PayPal number: ${paypalId}`);
            await new Promise(done=>setTimeout(done,attempt*1000));
        }
    }
}
