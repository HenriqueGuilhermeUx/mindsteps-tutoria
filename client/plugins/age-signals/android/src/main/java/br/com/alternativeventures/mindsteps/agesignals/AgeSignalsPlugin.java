package br.com.alternativeventures.mindsteps.agesignals;

import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.google.android.play.agesignals.AgeSignalsAccessRequest;
import com.google.android.play.agesignals.AgeSignalsManager;
import com.google.android.play.agesignals.AgeSignalsManagerFactory;
import com.google.android.play.agesignals.AgeSignalsRequest;
import com.google.android.play.agesignals.model.AgeSignalsStatus;

/**
 * Lê a faixa etária via Play Age Signals API (ECA Digital, obrigatório no
 * Brasil a partir de jan/2027). O sinal é usado SOMENTE para oferecer
 * experiência adequada à idade — nunca publicidade, marketing ou perfilamento.
 * Ausência/erro nunca trava o app: resolve com status != SHARED e limites nulos,
 * e o cadastro cai para faixa declarada.
 */
@CapacitorPlugin(name = "AgeSignals")
public class AgeSignalsPlugin extends Plugin {

    @PluginMethod
    public void getAgeBand(PluginCall call) {
        try {
            AgeSignalsManager manager = AgeSignalsManagerFactory.create(getContext());
            AgeSignalsAccessRequest accessRequest = AgeSignalsAccessRequest.builder()
                    .setActivity(getActivity())
                    .build();
            manager.requestAgeSignalsAccess(accessRequest)
                    .addOnSuccessListener(access -> {
                        Integer status = access.ageSignalsStatus();
                        if (status != null && status == AgeSignalsStatus.SHARED) {
                            manager.checkAgeSignals(AgeSignalsRequest.builder().build())
                                    .addOnSuccessListener(result -> {
                                        JSObject ret = new JSObject();
                                        ret.put("status", "SHARED");
                                        ret.put("ageLower", result.ageLower());
                                        ret.put("ageUpper", result.ageUpper());
                                        ret.put("ageRangeSource", result.ageRangeSource());
                                        call.resolve(ret);
                                    })
                                    .addOnFailureListener(e -> resolveNoSignal(call, "ERROR"));
                        } else {
                            resolveNoSignal(call, statusName(status));
                        }
                    })
                    .addOnFailureListener(e -> resolveNoSignal(call, "ERROR"));
        } catch (Exception e) {
            resolveNoSignal(call, "ERROR");
        }
    }

    private void resolveNoSignal(PluginCall call, String status) {
        JSObject ret = new JSObject();
        ret.put("status", status);
        ret.put("ageLower", null);
        ret.put("ageUpper", null);
        ret.put("ageRangeSource", null);
        call.resolve(ret);
    }

    private String statusName(Integer status) {
        if (status == null) return "UNSPECIFIED";
        if (status == AgeSignalsStatus.NOT_SHARED) return "NOT_SHARED";
        if (status == AgeSignalsStatus.VERIFICATION_REQUIRED) return "VERIFICATION_REQUIRED";
        if (status == AgeSignalsStatus.SHARED) return "SHARED";
        return "UNSPECIFIED";
    }
}
