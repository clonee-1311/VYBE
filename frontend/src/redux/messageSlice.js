import { createSlice } from "@reduxjs/toolkit"
const messageSlice=createSlice({
    name:"message",
    initialState:{
        selectedUser:null,
        messages:[],
        prevChatUsers:null
    },
    reducers:{
       setSelectedUser:(state,action)=>{
        state.selectedUser=action.payload
       } ,
        setMessages:(state,action)=>{
        if(typeof action.payload === 'function'){
          state.messages = action.payload(state.messages)
        } else {
          state.messages = action.payload
        }
       } ,
       setPrevChatUsers:(state,action)=>{
state.prevChatUsers=action.payload
       }
    }

})

export const {setSelectedUser,setMessages,setPrevChatUsers}=messageSlice.actions
export default messageSlice.reducer