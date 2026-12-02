// Textos y formatos compartidos por varias pantallas
export const estadosTorneo = [["PROXIMO", "Próximo"], ["EN_CURSO", "En curso"], ["FINALIZADO", "Finalizado"]];
export const estadosInscripcion = [["PENDIENTE", "Pendiente"], ["CONFIRMADA", "Confirmada"], ["RECHAZADA", "Rechazada"]];
export const roles = [["ADMIN", "Administrador"], ["ORGANIZADOR", "Organizador"]];

export const etiqueta = (lista, valor) => lista.find(([clave]) => clave === valor)?.[1] || valor;
export const pesos = (valor) => `$${Number(valor || 0).toLocaleString("es-CL")}`;
export const fecha = (valor) => valor ? new Date(valor.length === 10 ? `${valor}T00:00` : valor).toLocaleDateString("es-CL") : "";
export const fechaHora = (valor) => valor ? new Date(valor).toLocaleString("es-CL", { dateStyle: "short", timeStyle: "short" }) : "";
