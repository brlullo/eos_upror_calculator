// Shared prediction logic for the UPROR calculator and the parity test.
// Depends on a global MODEL_DATA loaded by model_data.js before this file.

function predictLR(scaled) {
    const coefs = MODEL_DATA.coefficients;
    const intercept = MODEL_DATA.intercept;
    let logit = intercept;
    for (let i = 0; i < scaled.length; i++) {
        logit += coefs[i] * scaled[i];
    }
    return 1.0 / (1.0 + Math.exp(-logit));
}

function predictSVM(scaled) {
    const svs = MODEL_DATA.support_vectors;
    const dualCoefs = MODEL_DATA.dual_coefs;
    const intercept = MODEL_DATA.intercept;
    const gamma = MODEL_DATA.gamma;
    const calibDf = MODEL_DATA.calib_df;
    const calibProb = MODEL_DATA.calib_prob;

    let decision = intercept;
    for (let s = 0; s < svs.length; s++) {
        let sqDist = 0;
        for (let i = 0; i < scaled.length; i++) {
            const d = scaled[i] - svs[s][i];
            sqDist += d * d;
        }
        decision += dualCoefs[s] * Math.exp(-gamma * sqDist);
    }

    if (decision <= calibDf[0]) return calibProb[0];
    if (decision >= calibDf[calibDf.length - 1]) return calibProb[calibProb.length - 1];

    for (let j = 0; j < calibDf.length - 1; j++) {
        if (decision >= calibDf[j] && decision <= calibDf[j + 1]) {
            const t = (decision - calibDf[j]) / (calibDf[j + 1] - calibDf[j]);
            return calibProb[j] + t * (calibProb[j + 1] - calibProb[j]);
        }
    }
    return calibProb[calibProb.length - 1];
}

function predictMLP(scaled) {
    const weights = MODEL_DATA.weights;
    const biases = MODEL_DATA.biases;
    const activation = MODEL_DATA.activation;
    const outActivation = MODEL_DATA.out_activation;

    let a = scaled.slice();

    for (let layer = 0; layer < weights.length; layer++) {
        const w = weights[layer];
        const b = biases[layer];
        const nOut = w[0].length;
        const z = new Array(nOut);

        for (let j = 0; j < nOut; j++) {
            let sum = b[j];
            for (let k = 0; k < a.length; k++) {
                sum += a[k] * w[k][j];
            }
            z[j] = sum;
        }

        if (layer < weights.length - 1) {
            if (activation === 'tanh') {
                a = z.map(v => Math.tanh(v));
            } else if (activation === 'relu') {
                a = z.map(v => Math.max(0, v));
            } else if (activation === 'logistic') {
                a = z.map(v => 1.0 / (1.0 + Math.exp(-v)));
            } else {
                a = z;
            }
        } else {
            if (outActivation === 'logistic') {
                a = z.map(v => 1.0 / (1.0 + Math.exp(-v)));
            } else if (outActivation === 'softmax') {
                const maxZ = Math.max(...z);
                const expZ = z.map(v => Math.exp(v - maxZ));
                const sumExp = expZ.reduce((s, v) => s + v, 0);
                a = expZ.map(v => v / sumExp);
            } else {
                a = z;
            }
        }
    }

    return a.length === 1 ? a[0] : a[1];
}

function predict(features) {
    const means = MODEL_DATA.scaler_means;
    const stds = MODEL_DATA.scaler_stds;

    const scaled = [];
    for (let i = 0; i < features.length; i++) {
        scaled.push((features[i] - means[i]) / stds[i]);
    }

    if (MODEL_DATA.model_type === 'LR') {
        return predictLR(scaled);
    } else if (MODEL_DATA.model_type === 'SVM') {
        return predictSVM(scaled);
    } else if (MODEL_DATA.model_type === 'MLP') {
        return predictMLP(scaled);
    } else {
        throw new Error('Unknown model type: ' + MODEL_DATA.model_type);
    }
}
