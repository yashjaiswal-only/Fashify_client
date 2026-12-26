import {css} from "styled-components"

//styles for phones and small tablets , use inside a styled component: ${mobile`padding:0;`}
export const mobile=(...args)=>css`
    @media only screen and (max-width:768px){
        ${css(...args)}
    }
`;
