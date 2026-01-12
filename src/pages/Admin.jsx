import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc } from 'firebase/firestore'
import { onAuthStateChanged, signOut } from 'firebase/auth'
import { db, auth } from '../firebase'
import { useToast } from '../components/ToastContainer'
import logo from '../assets/logo(2).png'
import styles from './Admin.module.css'

function Admin() {
  const [produtos, setProdutos] = useState([])
  const [loading, setLoading] = useState(true)
  const [user, setUser] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [editingProduto, setEditingProduto] = useState(null)
  const [deletingProduto, setDeletingProduto] = useState(null)
  const [formData, setFormData] = useState({
    nome: '',
    preco: '',
    disponivel: true
  })
  const navigate = useNavigate()
  const { showToast, ToastContainer } = useToast()

  useEffect(() => {
    let isMounted = true
    
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (isMounted) {
        if (currentUser) {
          setUser(currentUser)
          setLoading(false)
          carregarProdutos()
        } else {
          setLoading(false)
          navigate('/login')
        }
      }
    })

    return () => {
      isMounted = false
      unsubscribe()
    }
  }, [navigate])

  const carregarProdutos = async () => {
    try {
      setLoading(true)
      const querySnapshot = await getDocs(collection(db, 'produtos'))
      const produtosData = []
      querySnapshot.forEach((doc) => {
        produtosData.push({ id: doc.id, ...doc.data() })
      })
      produtosData.sort((a, b) => a.nome.localeCompare(b.nome))
      setProdutos(produtosData)
    } catch (error) {
      console.error('Erro ao carregar produtos:', error)
      showToast('Erro ao carregar produtos', 'error')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      const produtoData = {
        nome: formData.nome.trim(),
        preco: parseFloat(formData.preco),
        disponivel: formData.disponivel
      }

      if (editingProduto) {
        await updateDoc(doc(db, 'produtos', editingProduto.id), produtoData)
        showToast('Produto atualizado com sucesso!', 'success')
      } else {
        await addDoc(collection(db, 'produtos'), produtoData)
        showToast('Produto adicionado com sucesso!', 'success')
      }

      setFormData({ nome: '', preco: '', disponivel: true })
      setShowAddModal(false)
      setShowEditModal(false)
      setEditingProduto(null)
      carregarProdutos()
    } catch (error) {
      console.error('Erro ao salvar produto:', error)
      showToast('Erro ao salvar produto', 'error')
    }
  }

  const handleEdit = (produto) => {
    setEditingProduto(produto)
    setFormData({
      nome: produto.nome,
      preco: produto.preco.toString(),
      disponivel: produto.disponivel !== false
    })
    setShowEditModal(true)
  }

  const handleDeleteClick = (produto) => {
    setDeletingProduto(produto)
    setShowDeleteModal(true)
  }

  const handleDeleteConfirm = async () => {
    if (deletingProduto) {
      try {
        await deleteDoc(doc(db, 'produtos', deletingProduto.id))
        showToast('Produto excluído com sucesso!', 'success')
        setShowDeleteModal(false)
        setDeletingProduto(null)
        carregarProdutos()
      } catch (error) {
        console.error('Erro ao excluir produto:', error)
        showToast('Erro ao excluir produto', 'error')
      }
    }
  }

  const handleLogout = async () => {
    try {
      await signOut(auth)
      navigate('/login')
    } catch (error) {
      console.error('Erro ao fazer logout:', error)
    }
  }

  const toggleDisponibilidade = async (produto) => {
    try {
      await updateDoc(doc(db, 'produtos', produto.id), {
        disponivel: !produto.disponivel
      })
      showToast(`Produto ${!produto.disponivel ? 'disponibilizado' : 'indisponibilizado'}!`, 'success')
      carregarProdutos()
    } catch (error) {
      console.error('Erro ao atualizar disponibilidade:', error)
      showToast('Erro ao atualizar disponibilidade', 'error')
    }
  }

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Carregando...</div>
      </div>
    )
  }

  return (
    <div className={styles.container} translate="no">
      <ToastContainer />
      <header className={styles.header}>
        <img src={logo} alt="POLPA Mix DISTRIBUIÇÃO" className={styles.logo} />
        <div className={styles.headerActions}>
          <button onClick={() => navigate('/')} className={styles.botaoVoltar}>
            ← Voltar para Vendas
          </button>
          <button onClick={handleLogout} className={styles.botaoLogout}>
            Sair
          </button>
        </div>
      </header>

      <main className={styles.main}>
        <div className={styles.tituloContainer}>
          <h1 className={styles.titulo}>Painel Administrativo</h1>
          <button 
            onClick={() => {
              setShowAddModal(true)
              setEditingProduto(null)
              setFormData({ nome: '', preco: '', disponivel: true })
            }}
            className={styles.botaoAdicionar}
          >
            + Adicionar Produto
          </button>
        </div>

        <div className={styles.listaProdutos}>
          {produtos.length === 0 ? (
            <div className={styles.emptyMessage}>
              Nenhum produto cadastrado. Adicione o primeiro produto!
            </div>
          ) : (
            produtos.map(produto => (
              <div 
                key={produto.id} 
                className={`${styles.produtoItem} ${produto.disponivel === false ? styles.produtoIndisponivel : ''}`}
              >
                <div className={styles.produtoInfo}>
                  <div className={styles.produtoNomeContainer}>
                    <h3 className={styles.produtoNome}>{produto.nome}</h3>
                    <span className={styles.produtoPreco}>
                      R$ {produto.preco.toFixed(2).replace('.', ',')}
                    </span>
                  </div>
                  <div className={styles.produtoStatus}>
                    {produto.disponivel === false ? (
                      <span className={styles.badgeIndisponivel}>INDISPONÍVEL</span>
                    ) : (
                      <span className={styles.badgeDisponivel}>DISPONÍVEL</span>
                    )}
                  </div>
                </div>
                <div className={styles.produtoActions}>
                  <button
                    onClick={() => toggleDisponibilidade(produto)}
                    className={styles.botaoToggle}
                  >
                    {produto.disponivel === false ? '✓ Disponibilizar' : '✕ Indisponibilizar'}
                  </button>
                  <button
                    onClick={() => handleEdit(produto)}
                    className={styles.botaoEditar}
                  >
                    ✏️ Editar
                  </button>
                  <button
                    onClick={() => handleDeleteClick(produto)}
                    className={styles.botaoExcluir}
                  >
                    🗑️ Excluir
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </main>

      {/* Modal de Adicionar */}
      {showAddModal && (
        <div className={styles.modalOverlay} onClick={() => {
          setShowAddModal(false)
          setFormData({ nome: '', preco: '', disponivel: true })
        }}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitulo}>Adicionar Novo Produto</h2>
              <button 
                className={styles.modalClose}
                onClick={() => {
                  setShowAddModal(false)
                  setFormData({ nome: '', preco: '', disponivel: true })
                }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault()
              try {
                const produtoData = {
                  nome: formData.nome.trim(),
                  preco: parseFloat(formData.preco),
                  disponivel: formData.disponivel
                }
                await addDoc(collection(db, 'produtos'), produtoData)
                showToast('Produto adicionado com sucesso!', 'success')
                setFormData({ nome: '', preco: '', disponivel: true })
                setShowAddModal(false)
                carregarProdutos()
              } catch (error) {
                console.error('Erro ao salvar produto:', error)
                showToast('Erro ao salvar produto', 'error')
              }
            }} className={styles.modalForm}>
              <div className={styles.inputGroup}>
                <label htmlFor="add-nome">Nome do Produto:</label>
                <input
                  type="text"
                  id="add-nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                  placeholder="Ex: ABACAXI"
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="add-preco">Preço (R$):</label>
                <input
                  type="number"
                  id="add-preco"
                  step="0.01"
                  min="0"
                  value={formData.preco}
                  onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
                  required
                  placeholder="Ex: 16.00"
                />
              </div>

              <div className={styles.inputGroup}>
                <label>
                  <input
                    type="checkbox"
                    checked={formData.disponivel}
                    onChange={(e) => setFormData({ ...formData, disponivel: e.target.checked })}
                  />
                  Produto disponível
                </label>
              </div>

              <div className={styles.modalActions}>
                <button type="submit" className={styles.botaoSalvar}>
                  Adicionar
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowAddModal(false)
                    setFormData({ nome: '', preco: '', disponivel: true })
                  }}
                  className={styles.botaoCancelar}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Editar */}
      {showEditModal && (
        <div className={styles.modalOverlay} onClick={() => {
          setShowEditModal(false)
          setEditingProduto(null)
          setFormData({ nome: '', preco: '', disponivel: true })
        }}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitulo}>Editar Produto</h2>
              <button 
                className={styles.modalClose}
                onClick={() => {
                  setShowEditModal(false)
                  setEditingProduto(null)
                  setFormData({ nome: '', preco: '', disponivel: true })
                }}
              >
                ✕
              </button>
            </div>
            <form onSubmit={async (e) => {
              e.preventDefault()
              try {
                const produtoData = {
                  nome: formData.nome.trim(),
                  preco: parseFloat(formData.preco),
                  disponivel: formData.disponivel
                }
                await updateDoc(doc(db, 'produtos', editingProduto.id), produtoData)
                showToast('Produto atualizado com sucesso!', 'success')
                setFormData({ nome: '', preco: '', disponivel: true })
                setShowEditModal(false)
                setEditingProduto(null)
                carregarProdutos()
              } catch (error) {
                console.error('Erro ao salvar produto:', error)
                showToast('Erro ao salvar produto', 'error')
              }
            }} className={styles.modalForm}>
              <div className={styles.inputGroup}>
                <label htmlFor="modal-nome">Nome do Produto:</label>
                <input
                  type="text"
                  id="modal-nome"
                  value={formData.nome}
                  onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                  required
                  placeholder="Ex: ABACAXI"
                />
              </div>

              <div className={styles.inputGroup}>
                <label htmlFor="modal-preco">Preço (R$):</label>
                <input
                  type="number"
                  id="modal-preco"
                  step="0.01"
                  min="0"
                  value={formData.preco}
                  onChange={(e) => setFormData({ ...formData, preco: e.target.value })}
                  required
                  placeholder="Ex: 16.00"
                />
              </div>

              <div className={styles.inputGroup}>
                <label>
                  <input
                    type="checkbox"
                    checked={formData.disponivel}
                    onChange={(e) => setFormData({ ...formData, disponivel: e.target.checked })}
                  />
                  Produto disponível
                </label>
              </div>

              <div className={styles.modalActions}>
                <button type="submit" className={styles.botaoSalvar}>
                  Atualizar
                </button>
                <button 
                  type="button" 
                  onClick={() => {
                    setShowEditModal(false)
                    setEditingProduto(null)
                    setFormData({ nome: '', preco: '', disponivel: true })
                  }}
                  className={styles.botaoCancelar}
                >
                  Cancelar
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal de Excluir */}
      {showDeleteModal && deletingProduto && (
        <div className={styles.modalOverlay} onClick={() => {
          setShowDeleteModal(false)
          setDeletingProduto(null)
        }}>
          <div className={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <div className={styles.modalHeader}>
              <h2 className={styles.modalTitulo}>Confirmar Exclusão</h2>
              <button 
                className={styles.modalClose}
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeletingProduto(null)
                }}
              >
                ✕
              </button>
            </div>
            <div className={styles.modalBody}>
              <p>Tem certeza que deseja excluir o produto:</p>
              <p className={styles.produtoNomeModal}><strong>{deletingProduto.nome}</strong></p>
              <p className={styles.produtoPrecoModal}>R$ {deletingProduto.preco.toFixed(2).replace('.', ',')}</p>
              <p className={styles.warningText}>Esta ação não pode ser desfeita!</p>
            </div>
            <div className={styles.modalActions}>
              <button 
                onClick={handleDeleteConfirm}
                className={styles.botaoExcluirModal}
              >
                🗑️ Sim, Excluir
              </button>
              <button 
                onClick={() => {
                  setShowDeleteModal(false)
                  setDeletingProduto(null)
                }}
                className={styles.botaoCancelar}
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default Admin

