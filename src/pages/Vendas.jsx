import { useState, useRef, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../firebase'
import { useToast } from '../components/ToastContainer'
import logo from '../assets/logo(2).png'
import hero from '../assets/hero.jpeg'
import styles from './Vendas.module.css'

// Importar todas as imagens dos produtos
import abacaxiImg from '../assets/abacaxi.png'
import acaiImg from '../assets/acai.jpg'
import acerolaLaranjaImg from '../assets/acerola-laranja.png'
import acerolaImg from '../assets/acerola.avif'
import cacauImg from '../assets/cacau.png'
import cajuImg from '../assets/caju.png'
import cupuacuImg from '../assets/cupuacu1.png'
import goiabaImg from '../assets/goiaba.png'
import graviolaImg from '../assets/graviola.png'
import laranjaImg from '../assets/laranja.png'
import limaoImg from '../assets/limao.png'
import mangaImg from '../assets/manga.png'
import maracujaImg from '../assets/maracuja.png'
import mixAbacaxiHortelaImg from '../assets/mix_abacaxi_hortela.png'
import morangoImg from '../assets/morango.png'
import tangerinaImg from '../assets/tangerina.png'
import uvaImg from '../assets/uva.png'
import detoxImg from '../assets/detox.jpeg'
import mistaImg from '../assets/mista.jpeg'

// Mapeamento de nomes de produtos para imagens
const produtoImagens = {
  'ABACAXI COM HORTELÃ': mixAbacaxiHortelaImg,
  'ABACAXI C/ HORTELÃ': mixAbacaxiHortelaImg,
  'ABACAXI COM HORTELA': mixAbacaxiHortelaImg,
  'ABACAXI C/ HORTELA': mixAbacaxiHortelaImg,
  'ABACAXI': abacaxiImg,
  'AÇAÍ': acaiImg,
  'ACEROLA COM LARANJA': acerolaLaranjaImg,
  'ACEROLA': acerolaImg,
  'CACAU': cacauImg,
  'CAJU': cajuImg,
  'CUPUAÇU': cupuacuImg,
  'GOIABA': goiabaImg,
  'GRAVIOLA': graviolaImg,
  'LARANJA': laranjaImg,
  'LIMÃO': limaoImg,
  'MANGA': mangaImg,
  'MARACUJÁ': maracujaImg,
  'MORANGO': morangoImg,
  'TANGERINA': tangerinaImg,
  'UVA': uvaImg,
  'DETOX': detoxImg,
  'MISTA': mistaImg,
}

// Função para obter a imagem do produto baseado no nome
const obterImagemProduto = (nomeProduto) => {
  const nomeUpper = nomeProduto.toUpperCase().trim()
  
  // Primeiro tenta encontrar correspondência exata
  if (produtoImagens[nomeUpper]) {
    return produtoImagens[nomeUpper]
  }
  
  // Verifica se é abacaxi com hortelã (deve vir antes de verificar apenas "ABACAXI")
  if (nomeUpper.includes('ABACAXI') && (nomeUpper.includes('HORTELÃ') || nomeUpper.includes('HORTELA'))) {
    return mixAbacaxiHortelaImg
  }
  
  // Verifica se é acerola com laranja (deve vir antes de verificar apenas "ACEROLA")
  if (nomeUpper.includes('ACEROLA') && (nomeUpper.includes('LARANJA'))) {
    return acerolaLaranjaImg
  }
  
  // Depois tenta encontrar por substring, ordenando por tamanho (mais longas primeiro)
  // para priorizar correspondências mais específicas
  const chavesOrdenadas = Object.keys(produtoImagens).sort((a, b) => b.length - a.length)
  
  for (const chave of chavesOrdenadas) {
    if (nomeUpper.includes(chave)) {
      return produtoImagens[chave]
    }
  }
  
  return null
}

// Configure o número do WhatsApp aqui (apenas números, sem espaços ou caracteres especiais)
const WHATSAPP_NUMBER = '5533984197419' // Código do país (55) + DDD (33) + número

function Vendas() {
  const [produtos, setProdutos] = useState([])
  const [carrinho, setCarrinho] = useState({})
  const [loading, setLoading] = useState(true)
  const [isScrolled, setIsScrolled] = useState(false)
  const quantidadeInputRefs = useRef({})
  const mainRef = useRef(null)
  const { showToast, ToastContainer } = useToast()

  useEffect(() => {
    const carregarProdutos = async () => {
      try {
        setLoading(true)
        const querySnapshot = await getDocs(collection(db, 'produtos'))
        const produtosData = []
        querySnapshot.forEach((doc) => {
          produtosData.push({ id: doc.id, ...doc.data() })
        })
        // Ordenar por nome
        produtosData.sort((a, b) => a.nome.localeCompare(b.nome))
        setProdutos(produtosData)
      } catch (error) {
        console.error('Erro ao carregar produtos:', error)
        showToast('Erro ao carregar produtos. Verifique a conexão com o Firebase.', 'error')
      } finally {
        setLoading(false)
      }
    }

    carregarProdutos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Detectar scroll para diminuir o header
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY || document.documentElement.scrollTop
      // Diminui o header quando o scroll passar de 200px (aproximadamente quando chega nos produtos)
      setIsScrolled(scrollPosition > 200)
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Remove produtos indisponíveis do carrinho quando os produtos são carregados
  useEffect(() => {
    if (produtos.length === 0) return
    
    const produtosDisponiveis = produtos.filter(p => p.disponivel !== false)
    const produtosDisponiveisIds = new Set(produtosDisponiveis.map(p => p.id))
    
    // Remove do carrinho produtos que não estão mais disponíveis
    setCarrinho(prevCarrinho => {
      const keysCarrinho = Object.keys(prevCarrinho)
      const temProdutoIndisponivel = keysCarrinho.some(id => !produtosDisponiveisIds.has(id))
      
      // Só atualiza se houver produto indisponível no carrinho
      if (!temProdutoIndisponivel) {
        return prevCarrinho
      }
      
      const novoCarrinho = {}
      keysCarrinho.forEach(id => {
        if (produtosDisponiveisIds.has(id)) {
          novoCarrinho[id] = prevCarrinho[id]
        }
      })
      return novoCarrinho
    })
  }, [produtos])

  const handleCheckboxChange = (produtoId, checked) => {
    if (checked) {
      setCarrinho(prev => ({
        ...prev,
        [produtoId]: '' // Quando seleciona, deixa em branco
      }))
    } else {
      const novoCarrinho = { ...carrinho }
      delete novoCarrinho[produtoId]
      setCarrinho(novoCarrinho)
    }
  }

  const handleQuantidadeChange = (produtoId, quantidade) => {
    // Permite que o campo fique vazio temporariamente durante a digitação
    if (quantidade === '' || quantidade === null || quantidade === undefined) {
      setCarrinho(prev => ({
        ...prev,
        [produtoId]: ''
      }))
      return
    }
    
    // Remove caracteres não numéricos
    const valorLimpo = quantidade.replace(/[^0-9]/g, '')
    
    // Se não houver nada após limpar, deixa vazio
    if (valorLimpo === '') {
      setCarrinho(prev => ({
        ...prev,
        [produtoId]: ''
      }))
      return
    }
    
    // Converte para número e atualiza
    const qtd = parseInt(valorLimpo, 10)
    if (!isNaN(qtd) && qtd >= 0) {
      setCarrinho(prev => ({
        ...prev,
        [produtoId]: qtd
      }))
    }
  }

  const handleQuantidadeBlur = (produtoId) => {
    // Quando o campo perde o foco, se estiver vazio e o produto estiver selecionado, mantém vazio
    // Se não estiver selecionado, não faz nada (já está com 0)
    const quantidade = carrinho[produtoId]
    const isSelected = carrinho[produtoId] !== undefined && carrinho[produtoId] !== null
    
    if (isSelected && (quantidade === '' || quantidade === null || quantidade === undefined)) {
      // Mantém vazio se estiver selecionado
      setCarrinho(prev => ({
        ...prev,
        [produtoId]: ''
      }))
    }
  }

  const calcularTotal = () => {
    return Object.entries(carrinho).reduce((total, [id, quantidade]) => {
      const produto = produtos.find(p => p.id === id)
      const qtd = quantidade !== undefined && quantidade !== null && quantidade !== '' ? parseInt(quantidade) || 0 : 0
      return total + (produto ? produto.preco * qtd : 0)
    }, 0)
  }

  const formatarMensagemWhatsApp = () => {
    let mensagem = '🍹 *PEDIDO - POLPA Mix DISTRIBUIÇÃO*\n\n'
    mensagem += '📋 *Itens do Pedido:*\n\n'
    
    Object.entries(carrinho).forEach(([id, quantidade]) => {
      const produto = produtos.find(p => p.id === id)
      if (produto) {
        const qtd = quantidade !== undefined && quantidade !== null && quantidade !== '' ? parseInt(quantidade) || 0 : 0
        // Só adiciona na mensagem se a quantidade for maior que 0
        if (qtd > 0) {
          const subtotal = produto.preco * qtd
          mensagem += `• ${produto.nome}\n`
          mensagem += `  Quantidade: ${qtd} unidade(s)\n`
          mensagem += `  Preço unitário: R$ ${produto.preco.toFixed(2).replace('.', ',')}\n`
          mensagem += `  Subtotal: R$ ${subtotal.toFixed(2).replace('.', ',')}\n\n`
        }
      }
    })
    
    mensagem += `💰 *TOTAL: R$ ${calcularTotal().toFixed(2).replace('.', ',')}*\n\n`
    mensagem += 'Obrigado pelo pedido! 🎉'
    
    return encodeURIComponent(mensagem)
  }

  const enviarParaWhatsApp = () => {
    const mensagem = formatarMensagemWhatsApp()
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${mensagem}`
    console.log('URL WhatsApp:', url)
    
    // Cria um link temporário e clica nele para evitar bloqueios
    // Esta é a forma mais confiável de abrir links externos
    const link = document.createElement('a')
    link.href = url
    link.target = '_blank'
    link.rel = 'noopener noreferrer'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  const temProdutos = Object.entries(carrinho).some(([, quantidade]) => {
    const qtd = quantidade !== undefined && quantidade !== null && quantidade !== '' ? parseInt(quantidade) || 0 : 1
    return qtd > 0
  })

  if (loading) {
    return (
      <div className={styles.container}>
        <div className={styles.loading}>Carregando produtos...</div>
      </div>
    )
  }

  return (
    <div className={styles.container} translate="no">
      <ToastContainer />
      <header className={`${styles.header} ${isScrolled ? styles.headerScrolled : ''}`}>
        <img src={logo} alt="POLPA Mix DISTRIBUIÇÃO" className={styles.logo} />
      </header>
      
      <div className={styles.heroContainer}>
        <img src={hero} alt="Hero" className={styles.heroImage} />
      </div>
      
      <main className={styles.main} ref={mainRef}>
        <div className={styles.listaProdutos}>
          {produtos.length === 0 ? (
            <div className={styles.emptyMessage}>
              Nenhum produto disponível. Acesse o painel administrativo para adicionar produtos.
            </div>
          ) : (
            produtos.map(produto => {
              const isIndisponivel = produto.disponivel === false
              const produtoImagem = obterImagemProduto(produto.nome)
              return (
              <div 
                key={produto.id} 
                translate="no"
                className={`${styles.produtoItem} ${(carrinho[produto.id] !== undefined && carrinho[produto.id] !== null) ? styles.produtoItemSelecionado : ''} ${isIndisponivel ? styles.produtoItemIndisponivel : ''}`}
              >
                <div className={styles.produtoInfo}>
                  <input
                    type="checkbox"
                    id={`produto-${produto.id}`}
                    checked={carrinho[produto.id] !== undefined && carrinho[produto.id] !== null}
                    onChange={(e) => handleCheckboxChange(produto.id, e.target.checked)}
                    className={styles.checkbox}
                    disabled={isIndisponivel}
                  />
                  <div className={styles.produtoNomeContainer}>
                    <label 
                      htmlFor={`produto-${produto.id}`} 
                      translate="no"
                      className={`${styles.produtoNome} ${isIndisponivel ? styles.produtoNomeIndisponivel : ''}`}
                    >
                      {produto.nome}
                    </label>
                    {isIndisponivel && (
                      <div className={styles.badgeIndisponivel}>INDISPONÍVEL</div>
                    )}
                  </div>
                  <label htmlFor={`quantidade-${produto.id}`} className={styles.quantidadeLabel}>
                    Qtd:
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    id={`quantidade-${produto.id}`}
                    value={carrinho[produto.id] !== undefined && carrinho[produto.id] !== null 
                      ? (carrinho[produto.id] === '' ? '' : carrinho[produto.id].toString()) 
                      : '0'}
                    onChange={(e) => handleQuantidadeChange(produto.id, e.target.value)}
                    onBlur={() => handleQuantidadeBlur(produto.id)}
                    onFocus={(e) => {
                      const isSelected = carrinho[produto.id] !== undefined && carrinho[produto.id] !== null
                      if (isSelected && carrinho[produto.id] === '') {
                        e.target.select()
                      } else if (!isSelected) {
                        // Se não está selecionado, marca o checkbox e deixa vazio
                        handleCheckboxChange(produto.id, true)
                      }
                    }}
                    className={`${styles.quantidadeInput} ${(carrinho[produto.id] !== undefined && carrinho[produto.id] !== null) ? styles.quantidadeInputSelecionado : ''}`}
                    ref={(el) => (quantidadeInputRefs.current[produto.id] = el)}
                    disabled={isIndisponivel}
                  />
                </div>
                <div className={styles.precoContainer}>
                  {produtoImagem && (
                    <img 
                      src={produtoImagem} 
                      alt={produto.nome} 
                      className={styles.produtoImagem}
                    />
                  )}
                  <span translate="no" className={`${styles.preco} ${isIndisponivel ? styles.precoIndisponivel : ''}`}>
                    R$ {produto.preco.toFixed(2).replace('.', ',')}
                  </span>
                </div>
              </div>
            )
            })
          )}
        </div>

        {temProdutos && (
          <div className={styles.resumo} translate="no">
            <h2 className={styles.resumoTitulo}>Resumo do Pedido</h2>
            {Object.entries(carrinho).map(([id, quantidade]) => {
              const produto = produtos.find(p => p.id === id)
              if (!produto) return null
              const qtd = quantidade !== undefined && quantidade !== null && quantidade !== '' ? parseInt(quantidade) || 0 : 0
              // Só mostra no resumo se a quantidade for maior que 0
              if (qtd <= 0) return null
              const subtotal = produto.preco * qtd
              return (
                <div key={id} className={styles.resumoItem} translate="no">
                  <span translate="no">{produto.nome} x{qtd}</span>
                  <span translate="no">R$ {subtotal.toFixed(2).replace('.', ',')}</span>
                </div>
              )
            })}
            <div className={styles.total} translate="no">
              <strong translate="no">Total: R$ {calcularTotal().toFixed(2).replace('.', ',')}</strong>
            </div>
            <button 
              type="button"
              onClick={enviarParaWhatsApp}
              className={styles.botaoWhatsApp}
              style={{
                width: '100%',
                marginTop: '24px',
                padding: '18px 24px',
                backgroundColor: '#25d366',
                color: '#ffffff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '18px',
                fontWeight: 'bold',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                boxShadow: '0 2px 8px rgba(37, 211, 102, 0.2)'
              }}
            >
              📱 Enviar Pedido para WhatsApp
            </button>
          </div>
        )}

        <div className={styles.footer}>
          <Link to="/login" className={styles.linkPainel}>
            🔧 Painel Administrativo
          </Link>
        </div>
      </main>
    </div>
  )
}

export default Vendas

