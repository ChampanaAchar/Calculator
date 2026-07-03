import React, { useState, useEffect } from "react";
import "./App.css";

function App() {
    const [value, setValue] = useState("");
    const [expression, setExpression] = useState("");
    const [isDarkMode, setIsDarkMode] = useState(true);
    const [showHistory, setShowHistory] = useState(false);
    const [history, setHistory] = useState(() => {
        try {
            const saved = localStorage.getItem("calc_history");
            return saved ? JSON.parse(saved) : [];
        } catch {
            return [];
        }
    });

    useEffect(() => {
        try {
            localStorage.setItem("calc_history", JSON.stringify(history));
        } catch (e) {
            console.error(e);
        }
    }, [history]);

    // Handle button action
    const handleAction = (val) => {
        if (val === "AC") {
            setValue("");
            setExpression("");
        } else if (val === "DEL") {
            if (value === "Error") {
                setValue("");
            } else {
                setValue(value.slice(0, -1));
            }
        } else if (val === "=") {
            calculateResult();
        } else {
            if (value === "Error") {
                setValue(val);
            } else {
                setValue(value + val);
            }
        }
    };

    const calculateResult = () => {
        if (!value) return;
        try {
            // Replace visual representation if needed, then evaluate
            // Standard safety check
            const sanitized = value.replace(/%/g, "/100");
            // Simple validation before eval
            if (/[^0-9.+\-*/%() ]/g.test(sanitized)) {
                throw new Error("Invalid Input");
            }
            const result = Function(`"use strict"; return (${sanitized})`)();
            if (result === Infinity || result === -Infinity || isNaN(result)) {
                setValue("Error");
                setExpression(value + " =");
            } else {
                const formattedResult = Number(Number(result).toFixed(8)).toString();
                setHistory(prev => [{ expr: value, result: formattedResult }, ...prev.slice(0, 19)]);
                setExpression(value + " =");
                setValue(formattedResult);
            }
        } catch (error) {
            setValue("Error");
            setExpression(value + " =");
        }
    };

    // Keyboard support
    useEffect(() => {
        const handleKeyDown = (e) => {
            const key = e.key;
            if (key >= "0" && key <= "9") {
                handleAction(key);
            } else if (key === ".") {
                handleAction(".");
            } else if (key === "+" || key === "-" || key === "*" || key === "/" || key === "%") {
                handleAction(key);
            } else if (key === "Enter" || key === "=") {
                e.preventDefault();
                calculateResult();
            } else if (key === "Backspace") {
                handleAction("DEL");
            } else if (key === "Escape") {
                handleAction("AC");
            }
        };

        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [value]);

    const clearHistory = () => {
        setHistory([]);
    };

    return (
        <div className={`Application ${isDarkMode ? "dark-theme" : "light-theme"}`}>
            <div className="calculator-container">
                {/* macOS Style window dots */}
                <div className="window-header">
                    <div className="window-dots">
                        <span className="dot dot-close"></span>
                        <span className="dot dot-minimize"></span>
                        <span className="dot dot-expand"></span>
                    </div>
                    <div className="app-title">Calculator</div>
                    <div className="header-actions">
                        <button 
                            className="theme-toggle-btn"
                            onClick={() => setIsDarkMode(!isDarkMode)}
                            title="Toggle Theme"
                            aria-label="Toggle Theme"
                        >
                            {isDarkMode ? "☀️" : "🌙"}
                        </button>
                        <button 
                            className="history-toggle-btn"
                            onClick={() => setShowHistory(!showHistory)}
                            title="Calculation History"
                            aria-label="Calculation History"
                        >
                            📜
                        </button>
                    </div>
                </div>

                <div className="calculator-screen">
                    <div className="expression-display">{expression}</div>
                    <div className="value-display">{value || "0"}</div>
                </div>

                <div className="calculator-grid">
                    <button className="btn btn-danger" onClick={() => handleAction("AC")}>AC</button>
                    <button className="btn btn-warning" onClick={() => handleAction("DEL")}>DEL</button>
                    <button className="btn btn-operator" onClick={() => handleAction("/")}>/</button>
                    <button className="btn btn-operator" onClick={() => handleAction("%")}>%</button>

                    <button className="btn btn-num" onClick={() => handleAction("7")}>7</button>
                    <button className="btn btn-num" onClick={() => handleAction("8")}>8</button>
                    <button className="btn btn-num" onClick={() => handleAction("9")}>9</button>
                    <button className="btn btn-operator" onClick={() => handleAction("*")}>*</button>

                    <button className="btn btn-num" onClick={() => handleAction("4")}>4</button>
                    <button className="btn btn-num" onClick={() => handleAction("5")}>5</button>
                    <button className="btn btn-num" onClick={() => handleAction("6")}>6</button>
                    <button className="btn btn-operator" onClick={() => handleAction("-")}>-</button>

                    <button className="btn btn-num" onClick={() => handleAction("1")}>1</button>
                    <button className="btn btn-num" onClick={() => handleAction("2")}>2</button>
                    <button className="btn btn-num" onClick={() => handleAction("3")}>3</button>
                    <button className="btn btn-operator" onClick={() => handleAction("+")}>+</button>

                    <button className="btn btn-num" onClick={() => handleAction("00")}>00</button>
                    <button className="btn btn-num" onClick={() => handleAction("0")}>0</button>
                    <button className="btn btn-num" onClick={() => handleAction(".")}>.</button>
                    <button className="btn btn-equals" onClick={() => handleAction("=")}>=</button>
                </div>

                {/* History Sidebar */}
                <div className={`history-sidebar ${showHistory ? "show" : ""}`}>
                    <div className="history-sidebar-header">
                        <h3>History</h3>
                        <div className="history-header-actions">
                            <button className="clear-history-btn" onClick={clearHistory}>Clear</button>
                            <button className="close-history-btn" onClick={() => setShowHistory(false)} aria-label="Close History">✕</button>
                        </div>
                    </div>
                    <div className="history-list">
                        {history.length === 0 ? (
                            <div className="empty-history">No history yet</div>
                        ) : (
                            history.map((item, idx) => (
                                <div 
                                    key={idx} 
                                    className="history-item"
                                    onClick={() => {
                                        setValue(item.result);
                                        setExpression(item.expr + " =");
                                        setShowHistory(false);
                                    }}
                                >
                                    <span className="history-expr">{item.expr}</span>
                                    <span className="history-result">{item.result}</span>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default App;