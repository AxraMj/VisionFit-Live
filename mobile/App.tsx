import React, { useEffect, useRef } from 'react';
import { BackHandler, findNodeHandle, PermissionsAndroid, requireNativeComponent, StyleSheet, UIManager, View } from 'react-native';
import type { NativeSyntheticEvent, ViewProps } from 'react-native';
import { fetchBedrockCoachingAnalysis } from './src/coaching';
type MessageEvent=NativeSyntheticEvent<{message:string}>;
const Surface=requireNativeComponent<ViewProps & {onMessage:(event:MessageEvent)=>void}>('VisionFitSurface');
export default function App(){
  const surface=useRef<React.ElementRef<typeof Surface>>(null),inFlight=useRef(false);
  useEffect(()=>{
    const subscription=BackHandler.addEventListener('hardwareBackPress',()=>{
      const handle=findNodeHandle(surface.current);
      if(handle!==null){
        const command=UIManager.getViewManagerConfig('VisionFitSurface').Commands.evaluate;
        UIManager.dispatchViewManagerCommand(handle,command,["window.dispatchEvent(new Event('visionfit:back'));"]);
      }
      return true;
    });
    return()=>subscription.remove();
  },[]);
  const reply=(id:string,result:unknown,error?:string)=>{const handle=findNodeHandle(surface.current);if(handle===null)return;const command=UIManager.getViewManagerConfig('VisionFitSurface').Commands.evaluate;const script='window.visionfitNativeResponse?.('+JSON.stringify(id)+','+JSON.stringify(result??null)+','+JSON.stringify(error??null)+');';UIManager.dispatchViewManagerCommand(handle,command,[script]);};
  const onMessage=async(event:MessageEvent)=>{
    let id='';
    try{
      if(event.nativeEvent.message.length>18000)throw new Error('Request exceeds the supported size.');
      const data=JSON.parse(event.nativeEvent.message);if(typeof data.id!=='string'||data.id.length>80)return;id=data.id;
      if(data.type==='CAMERA_PERMISSION'){const granted=await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.CAMERA);if(granted!==PermissionsAndroid.RESULTS.GRANTED)throw new Error('Camera permission was denied. Choose demo mode or enable camera permission in device settings.');reply(id,{granted:true});}
      else if(data.type==='COACHING'){if(inFlight.current)throw new Error('A coaching request is already in progress.');inFlight.current=true;try{reply(id,await fetchBedrockCoachingAnalysis(data.payload));}finally{inFlight.current=false;}}
      else if(data.type==='EXIT')BackHandler.exitApp();
      else throw new Error('Unsupported native request.');
    }catch(error){if(id)reply(id,null,error instanceof Error?error.message:'The native request failed.');}
  };
  return <View style={styles.root}><Surface ref={surface} style={styles.surface} onMessage={onMessage}/></View>;
}
const styles=StyleSheet.create({root:{flex:1,backgroundColor:'#0d1513'},surface:{flex:1}});
