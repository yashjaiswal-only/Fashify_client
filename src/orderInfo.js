//small facts about an order , shared by the order list and the invoice

const DELIVERY_DAYS=5;

export const showDate=date=>date.toString().slice(0,15);
export const getOrderDate=order=>new Date(order.placed_at || order.createdAt);
export const getDeliveryDate=order=>{
    const date=getOrderDate(order);
    date.setDate(date.getDate()+DELIVERY_DAYS);
    return date;
}

//status comes from the database , an admin moves it forward
export const STEPS=['Order placed','Shipped','Delivered'];
export const getStep=order=>{
    const status=String(order.status).toLowerCase();
    if(status==='delivered') return 2;
    if(status==='shipped') return 1;
    return 0;
}
export const isCancelled=order=>/^cancell?ed$/i.test(order.status);

//PayPal gives an address in parts , cash orders use the one from the profile
export const getAddress=(address)=>{
    if(!address) return [];
    if(address.full) return [address.full];
    const {address_line_1,address_line_2,admin_area_2,admin_area_1,postal_code,country_code}=address;
    return [address_line_1,address_line_2,admin_area_2,[admin_area_1,postal_code].filter(Boolean).join(' '),country_code].filter(Boolean);
}
export const getPayment=({paymentMethod,paymentStatus})=>{
    if(paymentMethod==='cash') return 'Cash on delivery';
    if(paymentMethod==='paypal') return paymentStatus==='paid'?'Paid with PayPal':'PayPal (being processed)';
    return 'Not recorded';     //orders from before payments were saved
}
