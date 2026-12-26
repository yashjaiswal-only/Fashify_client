import { mobile } from "../responsive"
import Send from '@mui/icons-material/Send'
import styled from 'styled-components'

const Container=styled.div`
    height:60vh;
    background-color:#fcf5f5;
    display:flex;
    align-items: center;
    justify-content: center;
    flex-direction:column;
    ${mobile`height:auto; padding:3rem 1rem;`}
`
const Title=styled.h1`
    font-size:70px;
    margin-bottom:20px;
    ${mobile`font-size:2.2rem;`}
`
const Description=styled.div`
    font-size:24px;
    font-weight:300;
    margin-bottom:20px;
    ${mobile`font-size:1rem; text-align:center;`}
`
const InputContainer=styled.div`
    width:50%;
    height:40px;
    background-color:white;
    display:flex;
    justify-content: space-between;
    border:1px solid lightgray;
    ${mobile`width:100%;`}
`
const Input=styled.input`
    border:none;
    flex:8;
    padding-left:20px;
    ${mobile`min-width:0;`}
`
const Button=styled.button`
    flex:1;
    border:none;
    background-color:teal;
    color:white;

`

const Newsletter = () => {
  return (
    <div>
      <Container>
            <Title>Newsletter</Title>
            <Description>Get timely updates from your favorite product</Description>
            <InputContainer>
                <Input placeholder='Your email'/>
                <Button><Send/>
                </Button>    
            </InputContainer>
      </Container>
    </div>
  )
}

export default Newsletter
