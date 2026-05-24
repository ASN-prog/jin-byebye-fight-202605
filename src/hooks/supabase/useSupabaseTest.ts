import { supabase } from "../../lib/supabase";

export const useSupabaseTest = () => {
 const handleGetData = async () => {
    const {data, error} = await supabase.from('todo').select('*');
    return {data, error};
 }
 return {handleGetData};
};