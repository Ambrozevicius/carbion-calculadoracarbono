import React, { useState, useEffect,} from 'react';
const PieChartSection = React.lazy(() => import('./components/PieChartSection'));
import './App.css';

const questions = [
    {
        id: 1,
        question: 'Qual é o consumo anual de energia elétrica da empresa?',
        category: 'Energia',
        options: [
            { text: 'Menos de 10.000 kWh/ano', score: 10 },
            { text: 'Entre 10.000 e 50.000 kWh/ano', score: 40 },
            { text: 'Entre 50.000 e 200.000 kWh/ano', score: 80 },
            { text: 'Acima de 200.000 kWh/ano', score: 120 },
        ],
    },
    {
        id: 2,
        question: 'Quantos litros de combustível foram consumidos pela frota da empresa no último ano?',
        category: 'Frota',
        options: [
            { text: 'Menos de 1.000 L', score: 10 },
            { text: 'Entre 1.000 e 10.000 L', score: 40 },
            { text: 'Entre 10.000 e 50.000 L', score: 80 },
            { text: 'Acima de 50.000 L', score: 120 },
        ],
    },
    {
        id: 3,
        question: 'Qual é a principal fonte de energia elétrica utilizada?',
        category: 'Fonte de Energia',
        options: [
            { text: 'Geração própria 100% renovável', score: 10 },
            { text: 'Energia de fonte renovável (solar, eólica, etc.)', score: 20 },
            { text: 'Energia mista (parte rede pública, parte renovável)', score: 60 },
            { text: 'Rede pública convencional (sem fonte renovável)', score: 100 },
        ],
    },
    {
        id: 4,
        question: 'Como é feito o deslocamento dos funcionários até o trabalho?',
        category: 'Transporte',
        options: [
            { text: 'Bicicleta, caminhada ou home office', score: 10 },
            { text: 'Majoritariamente transporte público', score: 30 },
            { text: 'Transporte fornecido pela empresa (van, ônibus, etc.)', score: 50 },
            { text: 'Majoritariamente carro particular', score: 100 },
        ],
    },
    {
        id: 5,
        question: 'Qual é o destino final dos resíduos sólidos da empresa?',
        category: 'Reciclagem',
        options: [
            { text: 'Política de resíduo zero (reaproveitamento e compostagem)', score: 10 },
            { text: 'Coleta seletiva completa com parceiros de reciclagem', score: 30 },
            { text: 'Coleta seletiva parcial (alguns materiais reciclados)', score: 70 },
            { text: 'Lixo comum (sem separação)', score: 100 },
        ],
    },
    {
        id: 6,
        question: 'Quantos voos corporativos foram realizados pela empresa no último ano?',
        category: 'Transporte aéreo',
        options: [
            { text: 'Nenhum', score: 10 },
            { text: '1 a 10 voos', score: 40 },
            { text: '11 a 50 voos', score: 80 },
            { text: 'Mais de 50 voos', score: 120 },
        ],
    },
];


const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#A28BE0', '#FF5D9E'];

export default function carbioncalculator() {
    const [answers, setAnswers] = useState({});
    const [submitted, setSubmitted] = useState(false);
    const [history, setHistory] = useState([]);
    const [numeroQuestao, setNumeroQuestao] = useState(1);
    const [isExporting, setIsExporting] = useState(false);
    const [respostaAtual, setRespostaAtual] = useState({});

    useEffect(() => {
        const saved = localStorage.getItem('carbioncalculatorResult');
        const savedHistory = localStorage.getItem('carbioncalculatorHistory');
        if (saved) {
            setSubmitted(true);
            setAnswers(JSON.parse(saved));
        }
        if (savedHistory) {
            setHistory(JSON.parse(savedHistory));
        }
    }, []);

    const handleNumeroQuestao = () => {
        if (numeroQuestao >= questions.length) {
            setNumeroQuestao(1);
        } else {
            setNumeroQuestao(numeroQuestao + 1);
        }
    };

    const handleOptionChange = (questionId, score, answer) => {
        setAnswers({ ...answers, [questionId]: score });
        setRespostaAtual({ ...respostaAtual, [questionId]: answer });
    };

    const calculateTotal = () => {
        return Object.values(answers).reduce((total, score) => total + score, 0);
    };

    const getFeedback = total => {
        if (total < 100) return 'Excelente! Sua pegada ecológica é baixa.';
        if (total < 250) return 'Bom! Mas ainda há espaço para melhorias.';
        return 'Atenção! Suas ações estão gerando alto impacto ambiental.';
    };

    const getTips = () => {
        const tips = [];
        questions.forEach(q => {
            const score = answers[q.id] || 0;
            if (score > 50) {
                tips.push(`Reavalie seus hábitos em "${q.category}".`);
            }
        });
        return tips;
    };

    const handleSubmit = e => {
        e.preventDefault();
        setSubmitted(true);
        localStorage.setItem('carbioncalculatorResult', JSON.stringify(answers));
        const newEntry = { date: new Date().toLocaleString(), total: calculateTotal() };
        const updatedHistory = [...history, newEntry];
        setHistory(updatedHistory);
        localStorage.setItem('carbioncalculatorHistory', JSON.stringify(updatedHistory));
    };

    const resetForm = () => {
        setSubmitted(false);
        setAnswers({});
        setNumeroQuestao(1);
        setRespostaAtual('');
        localStorage.removeItem('carbioncalculatorResult');
    };

    const clearHistory = () => {
        const updatedHistory = [];
        setHistory(updatedHistory);
        setNumeroQuestao(numeroQuestao + 1);
        localStorage.removeItem('carbioncalculatorHistory');
    };

    const chartData = questions.map(q => ({
        name: q.category,
        value: answers[q.id] || 0,
    }));

    return (
        <div className="app">
            <div className="cabecalho">
                <h1>Calculadora de Pegada de Carbono de Empresas</h1>
            </div>

            {!submitted ? (
                <div className="form-container">
                    <form onSubmit={handleSubmit}>
                        {questions.map(q => (
                            <div
                                key={q.id}
                                className={`question ${
                                    numeroQuestao == q.id ? 'active' : 'inactive'
                                }`}
                            >
                                <p>{`${q.id} - ${q.question}`}</p>

                                {q.options.map((opt, idx) => (
                                    <label key={idx}>
                                        <input
                                            id={`q${q.id}-r${idx}`}
                                            type="radio"
                                            name={`question-${q.id}`}
                                            value={opt.score}
                                            onChange={() =>
                                                handleOptionChange(q.id, opt.score, opt.text)
                                            }
                                            checked={answers[q.id] === opt.score}
                                            required
                                        />
                                        <span>{opt.text}</span>
                                    </label>
                                ))}
                            </div>
                        ))}

                        {numeroQuestao == questions.length ? (
                            <button
                                data-umami-event="Questionario Preenchido"
                                data-umami-event-pergunta_1={respostaAtual[1]}
                                data-umami-event-pergunta_2={respostaAtual[2]}
                                data-umami-event-pergunta_3={respostaAtual[3]}
                                data-umami-event-pergunta_4={respostaAtual[4]}
                                data-umami-event-pergunta_5={respostaAtual[5]}
                                data-umami-event-pergunta_6={respostaAtual[6]}
                                type="submit"
                                disabled={Object.keys(answers).length < questions.length}
                            >
                                Calcular
                            </button>
                        ) : (
                            <button
                                className={`${
                                    Object.keys(answers).length < questions.length
                                        ? 'active-btn'
                                        : 'inactive-btn'
                                }`}
                                type="button"
                                onClick={() => handleNumeroQuestao()}
                                disabled={Object.keys(answers).length == numeroQuestao - 1}
                            >
                                Próxima pergunta
                            </button>
                        )}
                    </form>
                </div>
            ) : (
                <div id="result-section">
                    <div className="result-container">
                        <h2>Resultado</h2>
                        <p>
                            A pegada de carbono de sua empresa estimada é de <strong>{calculateTotal()}</strong> kg de CO₂
                            por mês.
                        </p>
                        <p className="feedback">{getFeedback(calculateTotal())}</p>

                            <PieChartSection chartData={chartData} />

                        {getTips().length > 0 && (
                            <div>
                                <h3>Dicas Sustentáveis:</h3>
                                <ul>
                                    {getTips().map((tip, index) => (
                                        <li key={index}>{tip}</li>
                                    ))}
                                </ul>
                            </div>
                        )}

                        {history.length > 0 && (
                            <div>
                                <h3>Histórico de Resultados:</h3>
                                <ul>
                                    {history.map((entry, index) => (
                                        <li key={index}>
                                            {entry.date} — {entry.total} kg CO₂
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>

                    <div className="action-buttons">
                        <button onClick={resetForm}>Refazer cálculo</button>
                        <button onClick={clearHistory} className="delete-btn">
                            Excluir histórico
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

