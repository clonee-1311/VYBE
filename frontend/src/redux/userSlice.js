import { createSlice } from "@reduxjs/toolkit"
const userSlice=createSlice({
    name:"user",
    initialState:{
        userData:null,
        suggestedUsers:null,
        profileData:null,
        following:[],
        searchData:null,
        notificationData:[]
    },
    reducers:{
       setUserData:(state,action)=>{
        state.userData=action.payload
       } ,
       setSuggestedUsers:(state,action)=>{
        state.suggestedUsers=action.payload
       } ,
       setProfileData:(state,action)=>{
        state.profileData=action.payload
       } ,
       setSearchData:(state,action)=>{
        state.searchData=action.payload
       },
        setNotificationData:(state,action)=>{
        if(typeof action.payload === 'function'){
          state.notificationData = action.payload(state.notificationData)
        } else {
          state.notificationData = action.payload
        }
       },
       setFollowing:(state,action)=>{
        state.following=action.payload
       },
       toggleFollow:(state,action)=>{
        const targetUserId=action.payload.toString()
        // ✅ .toString() on each id — handles ObjectId vs string safely
        const idx=state.following.findIndex(id=>id.toString()===targetUserId)
        if(idx!==-1){
          state.following.splice(idx,1)
        }else{
          state.following.push(targetUserId)
        }
       }
    }

})

export const {setUserData,setSuggestedUsers,setProfileData,toggleFollow,setFollowing,setSearchData,setNotificationData}=userSlice.actions
export default userSlice.reducer