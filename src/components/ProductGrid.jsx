import { useEffect, useRef, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useCart } from '../context/CartContext';
import { ChevronLeft, ChevronRight, ShoppingBag, Star, Loader2, SearchX, SlidersHorizontal, CheckCircle2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function ProductGrid({ categoria, busca, onImageClick }) {
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sortBy, setSortBy] = useState('relevance');
  const [addedId, setAddedId] = useState(null);
  const carouselRef = useRef(null);
  const { addToCart } = useCart();

  useEffect(() => {
    async function fetchProdutos() {
      setLoading(true);
      try {
        let query = supabase.from('produtos').select('*');

        if (categoria !== 'Todos') {
          query = query.eq('categoria', categoria);
        }

        if (busca) {
          query = query.ilike('nome', `%${busca}%`);
        }

        const { data, error } = await query;
        if (error) throw error;

        const sorted = [...(data || [])].sort((a, b) => {
          if (sortBy === 'price-asc') return Number(a.preco) - Number(b.preco);
          if (sortBy === 'price-desc') return Number(b.preco) - Number(a.preco);
          if (sortBy === 'sale') {
            const discountA = a.preco_antigo && a.preco_antigo > a.preco ? 1 : 0;
            const discountB = b.preco_antigo && b.preco_antigo > b.preco ? 1 : 0;
            return discountB - discountA;
          }
          return 0;
        });

        setProdutos(sorted);
      } catch (error) {
        console.error('Erro ao carregar produtos:', error.message);
      } finally {
        setLoading(false);
      }
    }

    const timer = setTimeout(() => {
      fetchProdutos();
    }, 250);

    return () => clearTimeout(timer);
  }, [categoria, busca, sortBy]);

  const handleAdd = (produto) => {
    addToCart(produto);
    setAddedId(produto.id);
    setTimeout(() => setAddedId(null), 1400);
  };

  const scrollCarousel = (direction) => {
    if (!carouselRef.current) return;
    const cardWidth = carouselRef.current.querySelector('article')?.offsetWidth || 320;
    carouselRef.current.scrollBy({
      left: direction * (cardWidth + 24),
      behavior: 'smooth'
    });
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 w-full bg-white rounded-[36px] border border-[#eadbd6]">
        <Loader2 className="animate-spin text-[#5b4037] mb-3" size={34} />
        <p className="text-[#9b6a5a] text-sm font-medium">Montando sua curadoria Lumina...</p>
      </div>
    );
  }

  return (
    <section className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <p className="text-[10px] font-black uppercase tracking-[0.24em] text-[#c2185b]">Catálogo</p>
          <h3 className="text-2xl font-black text-[#5b4037]">
            {produtos.length} {produtos.length === 1 ? 'produto encontrado' : 'produtos encontrados'}
          </h3>
        </div>
        <label className="flex items-center gap-2 bg-white border border-[#eadbd6] rounded-full px-4 py-3 shadow-sm text-xs font-bold text-[#7a5b51]">
          <SlidersHorizontal size={15} />
          Ordenar
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-transparent outline-none text-[#5b4037] font-black"
          >
            <option value="relevance">Relevância</option>
            <option value="sale">Ofertas</option>
            <option value="price-asc">Menor preço</option>
            <option value="price-desc">Maior preço</option>
          </select>
        </label>
        {produtos.length > 0 && (
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              className="w-11 h-11 rounded-full bg-white border border-[#eadbd6] text-[#5b4037] shadow-sm flex items-center justify-center hover:bg-[#5b4037] hover:text-white transition-colors"
              aria-label="Produtos anteriores"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              className="w-11 h-11 rounded-full bg-white border border-[#eadbd6] text-[#5b4037] shadow-sm flex items-center justify-center hover:bg-[#5b4037] hover:text-white transition-colors"
              aria-label="Proximos produtos"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      <div
        ref={carouselRef}
        className="flex gap-4 md:gap-6 overflow-x-auto scroll-smooth snap-x snap-mandatory pb-4 -mx-4 px-4 no-scrollbar"
      >
        <AnimatePresence mode="popLayout">
          {produtos.length > 0 ? (
            produtos.map((produto, index) => {
              const hasDiscount = produto.preco_antigo && produto.preco_antigo > produto.preco;
              const discountPercent = hasDiscount ? Math.round(((produto.preco_antigo - produto.preco) / produto.preco_antigo) * 100) : 0;

              return (
                <motion.article 
                  key={produto.id}
                  layout
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{ duration: 0.28, delay: index * 0.025 }}
                  className="group relative bg-white rounded-[30px] overflow-hidden shadow-sm border border-[#eadbd6] hover:shadow-2xl hover:-translate-y-1 transition-all duration-300 snap-start shrink-0 w-[78vw] max-w-[320px] sm:w-[300px] lg:w-[315px]"
                >
                  <button 
                    className="relative aspect-[4/5] w-full overflow-hidden bg-[#fff7f9] text-left"
                    onClick={() => onImageClick && onImageClick(produto)}
                  >
                    {hasDiscount && (
                      <span className="absolute left-3 top-3 z-10 bg-[#c2185b] text-white text-[10px] font-black px-3 py-1.5 rounded-full shadow-lg">
                        -{discountPercent}%
                      </span>
                    )}
                    <span className="absolute right-3 top-3 z-10 w-9 h-9 rounded-full bg-white/90 border border-[#eadbd6] flex items-center justify-center text-[#9b6a5a] group-hover:text-[#c2185b] transition">
                      <Star size={15} />
                    </span>
                    <img 
                      src={produto.imagem_url || 'https://via.placeholder.com/400'} 
                      alt={produto.nome}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                      onError={(e) => e.target.src = 'https://via.placeholder.com/400'}
                    />
                    <div className="absolute inset-x-4 bottom-4 translate-y-6 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-300 hidden md:block">
                      <span className="block text-center bg-white text-[#5b4037] rounded-full py-2.5 text-[11px] font-black uppercase tracking-[0.16em] shadow-xl">Ver detalhes</span>
                    </div>
                  </button>

                  <div className="p-4 md:p-5">
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <p className="text-[10px] text-[#9b6a5a] font-black uppercase tracking-[0.2em] truncate">{produto.categoria}</p>
                      <div className="flex items-center text-amber-400 gap-1 text-[10px] shrink-0">
                        <Star size={11} fill="currentColor" />
                        <span className="text-[#9b6a5a] font-bold">4.9</span>
                      </div>
                    </div>
                    <h3 className="text-sm md:text-base font-black text-[#5b4037] leading-tight line-clamp-2 min-h-[40px]">{produto.nome}</h3>
                    <p className="text-[11px] text-[#9b6a5a] mt-2 line-clamp-2 min-h-[32px]">
                      {produto.descricao || 'Produto selecionado para uma rotina de beleza sofisticada e eficiente.'}
                    </p>

                    <div className="mt-4 flex items-end justify-between gap-3">
                      <div>
                        {hasDiscount && <p className="text-xs text-[#9b6a5a] line-through">R$ {Number(produto.preco_antigo).toFixed(2)}</p>}
                        <p className="text-lg md:text-xl font-black text-[#5b4037]">R$ {Number(produto.preco).toFixed(2)}</p>
                        <p className="text-[10px] text-[#9b6a5a]">ou Pix com desconto</p>
                      </div>
                      <button 
                        onClick={() => handleAdd(produto)}
                        className={`shrink-0 w-11 h-11 rounded-full flex items-center justify-center transition-all shadow-lg active:scale-90 ${addedId === produto.id ? 'bg-emerald-500 text-white' : 'bg-[#5b4037] text-white hover:bg-[#c2185b]'}`}
                      >
                        {addedId === produto.id ? <CheckCircle2 size={20} /> : <ShoppingBag size={19} />}
                      </button>
                    </div>
                  </div>
                </motion.article>
              );
            })
          ) : (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              className="w-full text-center py-24 bg-white rounded-[36px] border border-[#eadbd6]"
            >
              <div className="flex justify-center mb-4 text-zinc-200">
                <SearchX size={54} />
              </div>
              <p className="text-[#7a5b51] font-bold">Nenhum produto encontrado.</p>
              <p className="text-[#9b6a5a] text-sm mt-1">Tente buscar por outra categoria ou nome.</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
