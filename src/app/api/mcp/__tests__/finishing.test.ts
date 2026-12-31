import {PATCH} from "../../finishing-options/manage/route";
import {requireAdminOrManager,AuthGuardError} from "@/lib/auth-guard-server";
import {reorderFinishingOptions} from "@/lib/services/finishing-options-service";
jest.mock("@/lib/auth-guard-server",()=>({...jest.requireActual("@/lib/auth-guard-error"),requireAdminOrManager:jest.fn()}));
jest.mock("@/lib/services/finishing-options-service",()=>({reorderFinishingOptions:jest.fn()}));
test("staf tidak dapat mengubah urutan finishing lewat API",async()=>{
 (requireAdminOrManager as jest.Mock).mockRejectedValue(new AuthGuardError("Ditolak",403));
 const res=await PATCH(new Request("https://app.gemiprint.com/api/finishing-options/manage",{method:"PATCH",body:JSON.stringify({updates:[]})}));
 expect(res.status).toBe(403);
 expect(reorderFinishingOptions).not.toHaveBeenCalled();
});
