'use client';

import React, { useState, useEffect } from 'react';
import { database } from '@/lib/firebase';
import { ref, set, get, onValue, remove } from 'firebase/database';
import { Participant, Jogo, PRICE_PER_GAME, MAX_GAMES, NUMBERS_PER_GAME, PIX_KEY } from '@/lib/types';
import { Users, Trophy, CheckCircle, XCircle, Lock, Unlock, DollarSign, Clock, AlertTriangle, Plus, Trash2 } from 'lucide-react';

export default function BolaoMegaVirada() {
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [formData, setFormData] = useState({
    nome: '',
    cpf: '',
    telefone: '',
    jogos: [[]] as number[][]
  });
  const [showSuccess, setShowSuccess] = useState(false);
  const [showPayment, setShowPayment] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isAdmin, setIsAdmin] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentGame, setCurrentGame] = useState(0);
  const [pendingParticipant, setPendingParticipant] = useState<Participant | null>(null);

  // Carrega participantes em tempo real do Firebase
  useEffect(() => {
    const participantsRef = ref(database, 'participants');
    const unsubscribe = onValue(participantsRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const loaded = Object.values(data) as Participant[];
        setParticipants(loaded.sort((a, b) => 
          new Date(b.dataRegistro).getTime() - new Date(a.dataRegistro).getTime()
        ));
      } else {
        setParticipants([]);
      }
      setLoading(false);
    }, (error) => {
      console.error('Erro ao carregar participantes:', error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  // Validação de CPF
  const validateCPF = (cpf: string): boolean => {
    cpf = cpf.replace(/[^\d]/g, '');
    if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;

    let sum = 0;
    for (let i = 0; i < 9; i++) sum += parseInt(cpf.charAt(i)) * (10 - i);
    let digit = 11 - (sum % 11);
    if (digit >= 10) digit = 0;
    if (digit !== parseInt(cpf.charAt(9))) return false;

    sum = 0;
    for (let i = 0; i < 10; i++) sum += parseInt(cpf.charAt(i)) * (11 - i);
    digit = 11 - (sum % 11);
    if (digit >= 10) digit = 0;

    return digit === parseInt(cpf.charAt(10));
  };

  // Formatação de CPF
  const formatCPF = (value: string): string => {
    return value
      .replace(/[^\d]/g, '')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d)/, '$1.$2')
      .replace(/(\d{3})(\d{1,2})$/, '$1-$2')
      .slice(0, 14);
  };

  // Formatação de telefone
  const formatPhone = (value: string): string => {
    return value
      .replace(/[^\d]/g, '')
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{5})(\d)/, '$1-$2')
      .slice(0, 15);
  };

  // Toggle de números
  const toggleNumber = (num: number) => {
    setFormData(prev => {
      const newJogos = [...prev.jogos];
      const jogo = newJogos[currentGame];
      
      if (jogo.includes(num)) {
        newJogos[currentGame] = jogo.filter(n => n !== num);
      } else if (jogo.length < NUMBERS_PER_GAME) {
        newJogos[currentGame] = [...jogo, num].sort((a, b) => a - b);
      }
      
      return { ...prev, jogos: newJogos };
    });
    setErrors({});
  };

  // Adicionar jogo
  const addGame = () => {
    if (formData.jogos.length < MAX_GAMES) {
      setFormData(prev => ({
        ...prev,
        jogos: [...prev.jogos, []]
      }));
      setCurrentGame(formData.jogos.length);
    }
  };

  // Remover jogo
  const removeGame = (idx: number) => {
    setFormData(prev => ({
      ...prev,
      jogos: prev.jogos.filter((_, i) => i !== idx)
    }));
    if (currentGame >= formData.jogos.length - 1) {
      setCurrentGame(Math.max(0, formData.jogos.length - 2));
    }
  };

  // Envio do formulário
  const handleSubmit = async () => {
    const newErrors: Record<string, string> = {};

    if (!formData.nome.trim()) newErrors.nome = 'Nome obrigatório';
    if (!formData.telefone.trim()) newErrors.telefone = 'Telefone obrigatório';

    const cpf = formData.cpf.replace(/[^\d]/g, '');
    if (!cpf) {
      newErrors.cpf = 'CPF obrigatório';
    } else if (!validateCPF(cpf)) {
      newErrors.cpf = 'CPF inválido';
    } else if (participants.some(p => p.cpf === cpf)) {
      newErrors.cpf = 'CPF já cadastrado';
    }

    const validGames = formData.jogos.filter(j => j.length === NUMBERS_PER_GAME);
    if (validGames.length === 0) {
      newErrors.general = 'Complete pelo menos 1 jogo com 6 números';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const jogos: Jogo[] = validGames.map(numeros => ({
      numeros,
      dataRegistro: new Date().toLocaleString('pt-BR')
    }));

    const newParticipant: Participant = {
      id: `${Date.now()}-${Math.random()}`,
      nome: formData.nome,
      cpf,
      telefone: formData.telefone.replace(/[^\d]/g, ''),
      jogos,
      valor: validGames.length * PRICE_PER_GAME,
      status: 'pendente',
      dataRegistro: new Date().toISOString(),
      dataAtualizacao: new Date().toISOString()
    };

    setPendingParticipant(newParticipant);
    setShowPayment(true);
  };

  // Confirmar pagamento
  const confirmPayment = async () => {
    if (!pendingParticipant) return;

    try {
      const participant: Participant = {
        ...pendingParticipant,
        status: 'pago',
        dataAtualizacao: new Date().toISOString()
      };

      const participantsRef = ref(database, `participants/${participant.id}`);
      await set(participantsRef, participant);

      setFormData({ nome: '', cpf: '', telefone: '', jogos: [[]] });
      setCurrentGame(0);
      setErrors({});
      setShowPayment(false);
      setPendingParticipant(null);
      setShowSuccess(true);
      setTimeout(() => setShowSuccess(false), 3000);
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar. Tente novamente.');
    }
  };

  // Remover participante (admin)
  const removeParticipant = async (p: Participant) => {
    if (!isAdmin) {
      alert('Apenas o administrador pode remover!');
      return;
    }

    if (!window.confirm(`Remover ${p.nome}?`)) return;

    try {
      const participantRef = ref(database, `participants/${p.id}`);
      await remove(participantRef);
    } catch (error) {
      console.error('Erro ao remover:', error);
      alert('Erro ao remover.');
    }
  };

  // Atualizar status de pagamento (admin)
  const updatePaymentStatus = async (p: Participant) => {
    if (!isAdmin) return;

    const newStatus = p.status === 'pendente' ? 'pago' : 'pendente';
    const updated: Participant = {
      ...p,
      status: newStatus,
      dataAtualizacao: new Date().toISOString()
    };

    try {
      const participantRef = ref(database, `participants/${p.id}`);
      await set(participantRef, updated);
    } catch (error) {
      console.error('Erro ao atualizar status:', error);
      alert('Erro ao atualizar status.');
    }
  };

  // Cálculos
  const totalArrecadado = participants
    .filter(p => p.status === 'pago')
    .reduce((sum, p) => sum + p.valor, 0);

  const totalPendente = participants
    .filter(p => p.status === 'pendente')
    .reduce((sum, p) => sum + p.valor, 0);

  const totalJogos = participants
    .reduce((sum, p) => sum + p.jogos.length, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-700">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-white mb-4 mx-auto"></div>
          <p className="text-white text-xl">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-900 via-green-800 to-green-700 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-2 drop-shadow-lg">
            🎰 Bolão Mega da Virada
          </h1>
          <p className="text-green-100 text-lg">2025 / 2026</p>
          <p className="text-green-200 text-sm mt-2">R$ {PRICE_PER_GAME.toFixed(2)} por jogo</p>
        </div>

        {/* Success Message */}
        {showSuccess && (
          <div className="mb-6 p-4 bg-green-500 text-white rounded-lg flex items-center gap-3 shadow-lg">
            <CheckCircle size={24} />
            <span>Pagamento confirmado! Boa sorte! 🍀</span>
          </div>
        )}

        {/* Main Content */}
        <div className="grid md:grid-cols-3 gap-6">
          {/* Formulário */}
          <div className="md:col-span-2">
            <div className="bg-white rounded-lg shadow-xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <Users size={28} className="text-green-600" />
                Novo Participante
              </h2>

              {errors.general && (
                <div className="mb-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded flex items-center gap-2">
                  <AlertTriangle size={20} />
                  {errors.general}
                </div>
              )}

              {/* Nome */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Nome *</label>
                <input
                  type="text"
                  value={formData.nome}
                  onChange={(e) => setFormData({...formData, nome: e.target.value})}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.nome ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Seu nome completo"
                />
                {errors.nome && <p className="text-red-500 text-sm mt-1">{errors.nome}</p>}
              </div>

              {/* CPF */}
              <div className="mb-4">
                <label className="block text-sm font-semibold text-gray-700 mb-2">CPF *</label>
                <input
                  type="text"
                  value={formData.cpf}
                  onChange={(e) => setFormData({...formData, cpf: formatCPF(e.target.value)})}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.cpf ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="000.000.000-00"
                />
                {errors.cpf && <p className="text-red-500 text-sm mt-1">{errors.cpf}</p>}
              </div>

              {/* Telefone */}
              <div className="mb-6">
                <label className="block text-sm font-semibold text-gray-700 mb-2">Telefone *</label>
                <input
                  type="text"
                  value={formData.telefone}
                  onChange={(e) => setFormData({...formData, telefone: formatPhone(e.target.value)})}
                  className={`w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 ${errors.telefone ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="(11) 99999-9999"
                />
                {errors.telefone && <p className="text-red-500 text-sm mt-1">{errors.telefone}</p>}
              </div>

              {/* Seleção de Números */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Selecione 6 números</h3>
                  <div className="text-sm text-gray-600">
                    Jogo {currentGame + 1} de {formData.jogos.length}
                  </div>
                </div>

                {/* Abas de Jogos */}
                <div className="flex gap-2 mb-4 flex-wrap">
                  {formData.jogos.map((jogo, idx) => (
                    <div key={idx} className="relative">
                      <button
                        onClick={() => setCurrentGame(idx)}
                        className={`px-3 py-2 rounded-lg font-semibold transition ${
                          currentGame === idx
                            ? 'bg-green-600 text-white'
                            : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
                        }`}
                      >
                        J{idx + 1}
                        {jogo.length === NUMBERS_PER_GAME && <CheckCircle size={16} className="inline ml-1" />}
                      </button>
                      {formData.jogos.length > 1 && (
                        <button
                          onClick={() => removeGame(idx)}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                        >
                          <Trash2 size={14} />
                        </button>
                      )}
                    </div>
                  ))}
                  {formData.jogos.length < MAX_GAMES && (
                    <button
                      onClick={addGame}
                      className="px-3 py-2 rounded-lg bg-blue-500 text-white font-semibold hover:bg-blue-600 flex items-center gap-1"
                    >
                      <Plus size={16} /> Novo
                    </button>
                  )}
                </div>

                {/* Grid de Números */}
                <div className="grid grid-cols-6 gap-2 mb-4">
                  {Array.from({length: 60}, (_, i) => i + 1).map(num => (
                    <button
                      key={num}
                      onClick={() => toggleNumber(num)}
                      className={`py-3 rounded-lg font-bold transition ${
                        formData.jogos[currentGame].includes(num)
                          ? 'bg-green-600 text-white border-2 border-green-700'
                          : 'bg-gray-200 text-gray-800 hover:bg-gray-300 border-2 border-transparent'
                      }`}
                    >
                      {num.toString().padStart(2, '0')}
                    </button>
                  ))}
                </div>

                {/* Selecionados */}
                <div className="bg-green-50 p-4 rounded-lg border-l-4 border-green-600">
                  <p className="text-sm font-semibold text-gray-700 mb-2">Selecionados:</p>
                  <p className="text-green-600 font-bold text-lg">
                    {formData.jogos[currentGame].join(', ') || 'Nenhum número selecionado'}
                  </p>
                </div>
              </div>

              {/* Total de Jogos */}
              <div className="mb-6 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-600">
                <p className="text-gray-700">
                  <span className="font-semibold">{formData.jogos.filter(j => j.length === NUMBERS_PER_GAME).length}</span> jogo(s) × R$ {PRICE_PER_GAME.toFixed(2)} = <span className="text-2xl font-bold text-green-600">R$ {(formData.jogos.filter(j => j.length === NUMBERS_PER_GAME).length * PRICE_PER_GAME).toFixed(2)}</span>
                </p>
              </div>

              {/* Botão de Submit */}
              <button
                onClick={handleSubmit}
                className="w-full bg-green-600 text-white py-3 rounded-lg font-bold text-lg hover:bg-green-700 transition shadow-lg"
              >
                Prosseguir para Pagamento
              </button>
            </div>
          </div>

          {/* Sidebar - Stats e Admin */}
          <div className="space-y-6">
            {/* Statistics */}
            <div className="bg-white rounded-lg shadow-xl p-6">
              <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center gap-2">
                <Trophy className="text-yellow-500" size={24} />
                Estatísticas
              </h3>
              <div className="space-y-3">
                <div>
                  <p className="text-gray-600 text-sm">Total de Participantes</p>
                  <p className="text-3xl font-bold text-green-600">{participants.length}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Pagos</p>
                  <p className="text-2xl font-bold text-green-600">{participants.filter(p => p.status === 'pago').length}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Pendentes</p>
                  <p className="text-2xl font-bold text-yellow-600">{participants.filter(p => p.status === 'pendente').length}</p>
                </div>
                <div className="border-t pt-3">
                  <p className="text-gray-600 text-sm">Arrecadado</p>
                  <p className="text-2xl font-bold text-green-600">R$ {totalArrecadado.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Pendente</p>
                  <p className="text-2xl font-bold text-yellow-600">R$ {totalPendente.toFixed(2)}</p>
                </div>
                <div>
                  <p className="text-gray-600 text-sm">Total de Jogos</p>
                  <p className="text-2xl font-bold text-blue-600">{totalJogos}</p>
                </div>
              </div>
            </div>

            {/* Admin Panel */}
            {!isAdmin ? (
              <div className="bg-white rounded-lg shadow-xl p-6">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Lock className="text-red-500" size={24} />
                  Acesso Admin
                </h3>
                <input
                  type="password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter' && passwordInput === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
                      setIsAdmin(true);
                      setPasswordInput('');
                    }
                  }}
                  placeholder="Senha"
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-red-500"
                />
                <button
                  onClick={() => {
                    if (passwordInput === process.env.NEXT_PUBLIC_ADMIN_PASSWORD) {
                      setIsAdmin(true);
                      setPasswordInput('');
                    } else {
                      alert('Senha incorreta');
                    }
                  }}
                  className="w-full bg-red-600 text-white py-2 rounded-lg font-bold hover:bg-red-700 transition"
                >
                  Entrar
                </button>
              </div>
            ) : (
              <div className="bg-red-50 rounded-lg shadow-xl p-6 border-l-4 border-red-600">
                <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
                  <Unlock className="text-green-600" size={24} />
                  Painel Admin
                </h3>
                <button
                  onClick={() => {
                    setIsAdmin(false);
                    setPasswordInput('');
                  }}
                  className="w-full bg-red-600 text-white py-2 rounded-lg font-bold hover:bg-red-700 transition"
                >
                  Sair
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Modal de Pagamento */}
        {showPayment && pendingParticipant && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-lg shadow-2xl max-w-md w-full p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Confirmar Pagamento</h2>
              
              <div className="mb-6 p-4 bg-green-50 rounded-lg border-l-4 border-green-600">
                <p className="text-sm text-gray-600 mb-1">Nome</p>
                <p className="font-bold text-gray-800 text-lg">{pendingParticipant.nome}</p>
                <p className="text-sm text-gray-600 mt-3 mb-1">CPF</p>
                <p className="font-bold text-gray-800">{pendingParticipant.cpf}</p>
                <p className="text-sm text-gray-600 mt-3 mb-1">Valor</p>
                <p className="font-bold text-green-600 text-xl">R$ {pendingParticipant.valor.toFixed(2)}</p>
              </div>

              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-center text-sm text-gray-600 mb-3">Chave PIX:</p>
                <div className="bg-white p-3 rounded border-2 border-green-600 text-center">
                  <p className="font-mono font-bold text-green-600 break-all">{PIX_KEY}</p>
                </div>
              </div>

              <div className="mb-6 p-4 bg-yellow-50 rounded-lg border-l-4 border-yellow-600">
                <p className="text-sm font-semibold text-gray-700">⚠️ Importante:</p>
                <p className="text-sm text-gray-700 mt-2">Após fazer o PIX, clique em "Confirmei o Pagamento" abaixo. O administrador validará seu pagamento.</p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setShowPayment(false);
                    setPendingParticipant(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-800 py-2 rounded-lg font-bold hover:bg-gray-400 transition"
                >
                  Cancelar
                </button>
                <button
                  onClick={confirmPayment}
                  className="flex-1 bg-green-600 text-white py-2 rounded-lg font-bold hover:bg-green-700 transition"
                >
                  Confirmei o Pagamento
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Lista de Participantes */}
        <div className="mt-8 bg-white rounded-lg shadow-xl p-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
            <Users size={28} className="text-green-600" />
            Participantes
          </h2>

          {participants.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-600 text-lg">Seja o primeiro!</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b-2 border-gray-300">
                    <th className="px-4 py-3 text-left text-gray-700 font-bold">Nome</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-bold">CPF</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-bold">Jogos</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-bold">Valor</th>
                    <th className="px-4 py-3 text-left text-gray-700 font-bold">Status</th>
                    {isAdmin && <th className="px-4 py-3 text-left text-gray-700 font-bold">Ações</th>}
                  </tr>
                </thead>
                <tbody>
                  {participants.map(p => (
                    <tr key={p.id} className="border-b border-gray-200 hover:bg-gray-50">
                      <td className="px-4 py-3 text-gray-800 font-semibold">{p.nome}</td>
                      <td className="px-4 py-3 text-gray-600 font-mono">{p.cpf.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4')}</td>
                      <td className="px-4 py-3 text-gray-600">{p.jogos.length} {p.jogos.length === 1 ? 'jogo' : 'jogos'}</td>
                      <td className="px-4 py-3 text-gray-800 font-bold">R$ {p.valor.toFixed(2)}</td>
                      <td className="px-4 py-3">
                        {p.status === 'pago' ? (
                          <span className="flex items-center gap-1 text-green-600 font-semibold">
                            <CheckCircle size={18} /> Pago
                          </span>
                        ) : (
                          <span className="flex items-center gap-1 text-yellow-600 font-semibold">
                            <Clock size={18} /> Pendente
                          </span>
                        )}
                      </td>
                      {isAdmin && (
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <button
                              onClick={() => updatePaymentStatus(p)}
                              className={`px-3 py-1 rounded text-white font-bold text-sm transition ${
                                p.status === 'pendente'
                                  ? 'bg-green-600 hover:bg-green-700'
                                  : 'bg-yellow-600 hover:bg-yellow-700'
                              }`}
                            >
                              {p.status === 'pendente' ? 'Marcar Pago' : 'Desmarcar'}
                            </button>
                            <button
                              onClick={() => removeParticipant(p)}
                              className="px-3 py-1 bg-red-600 text-white rounded font-bold text-sm hover:bg-red-700 transition"
                            >
                              Remover
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="text-center mt-8 text-green-100">
          <p className="text-sm">🍀 Boa sorte a todos! 🍀</p>
          <p className="text-sm mt-2">Sorteio: 31/12/2025</p>
        </div>
      </div>
    </div>
  );
}
