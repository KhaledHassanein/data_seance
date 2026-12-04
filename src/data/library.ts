/** Fictional categories and educational rules; these describe no real app's practices. */
import type { FictionalApp, Rule, Ward } from '../domain/types';
export const APPS: FictionalApp[] = [
 {id:'navigation',kinds:['location','timestamp','device']}, {id:'fitness',kinds:['activity','heart_rate','timestamp','device']},
 {id:'shopping',kinds:['purchases','email','device']}, {id:'social',kinds:['contacts','interests','email','device']},
 {id:'weather',kinds:['location','device']}, {id:'wallet',kinds:['transactions','identity','email']},
 {id:'calendar',kinds:['events','timestamp','email']}, {id:'music',kinds:['listening','device','interests']},
 {id:'sleep',kinds:['sleep','timestamp','device']}, {id:'photo',kinds:['image_metadata','location','timestamp']},
 {id:'browser',kinds:['browsing','device','interests']}, {id:'delivery',kinds:['address','purchases','email']}
];
export const RULES: Rule[] = [
 {id:'r01',inputs:['location','timestamp'],output:'routine',evidence:'empirical',sourceIds:['mobility']},
 {id:'r02',inputs:['routine','address'],output:'home',evidence:'illustrative',sourceIds:[]},
 {id:'r03',inputs:['email','device'],output:'identity_link',evidence:'framework',sourceIds:['linddun']},
 {id:'r04',inputs:['purchases','transactions'],output:'spending',evidence:'logical',sourceIds:[]},
 {id:'r05',inputs:['interests','browsing'],output:'interest_profile',evidence:'illustrative',sourceIds:[]},
 {id:'r06',inputs:['activity','heart_rate'],output:'fitness_pattern',evidence:'illustrative',sourceIds:[]},
 {id:'r07',inputs:['sleep','timestamp'],output:'sleep_window',evidence:'logical',sourceIds:[]},
 {id:'r08',inputs:['events','timestamp'],output:'availability',evidence:'logical',sourceIds:[]},
 {id:'r09',inputs:['contacts','events'],output:'social_overlap',evidence:'illustrative',sourceIds:[]},
 {id:'r10',inputs:['listening','interests'],output:'taste',evidence:'illustrative',sourceIds:[]},
 {id:'r11',inputs:['image_metadata','location'],output:'photo_location',evidence:'logical',sourceIds:[]},
 {id:'r12',inputs:['home','identity_link'],output:'identified_home',evidence:'illustrative',sourceIds:[]},
 {id:'r13',inputs:['routine','events'],output:'attendance',evidence:'illustrative',sourceIds:[]},
 {id:'r14',inputs:['spending','interest_profile'],output:'targeting',evidence:'illustrative',sourceIds:[]},
 {id:'r15',inputs:['identity_link','fitness_pattern'],output:'identified_fitness',evidence:'illustrative',sourceIds:[]}
];
export const WARDS: Ward[] = [
 {id:'location',removes:['location'],effort:1,utilityLoss:3},
 {id:'identifier',removes:['device'],effort:1,utilityLoss:1},
 {id:'activity',removes:['heart_rate'],effort:1,utilityLoss:2},
 {id:'history',removes:['browsing','purchases','transactions'],effort:2,utilityLoss:3},
 {id:'metadata',removes:['image_metadata'],effort:1,utilityLoss:1},
 {id:'isolation',removes:[],effort:2,utilityLoss:1}
];
export const DEFAULT_SCENARIO = {appIds:['navigation','fitness','shopping','social','calendar','delivery'], commonRecipient:true, linkRecords:true, wardIds:[]};
export const SOURCES = [
 {id:'mobility',title:'de Montjoye et al. (2013) · Unique in the Crowd',url:'https://www.nature.com/articles/srep01376'},
 {id:'linddun',title:'LINDDUN · Privacy threat categories',url:'https://linddun.org/linddun-go-categories/'},
 {id:'nist',title:'NIST · Privacy Framework',url:'https://www.nist.gov/privacy-framework'}
];
