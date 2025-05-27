import {InjectionToken} from "@angular/core"

export interface LoginI{
    usr_usuario?:string | null ,
    usr_password?:string  | null,
    cambio?:number
    
}

export interface TokenI{
    token?:string | null
    
}

export interface ResultadoPermisosI
{
     menu: ResultadoMenuI[] ;
     cartera: ResultadoServicioI[];
     gestor: ResultadoGestorI;
}

export interface ResultadoMenuI
{
    men_descripcion: string;
    men_url: string;
    men_icono: string;
    men_lectura: string;
    men_esactivo: string;
}
export interface ResultadoServicioI
{
    serv_id: Number;
    serv_nombre: string;
    tippserv_nombre: string;
    serv_descripcion: string;
    serv_esactivo: string;
}
export interface ResultadoGestorI
{
    ges_id: Number;
    ges_nombres: string;
    ges_apellidos: string;
    ges_esactivo: string;    
    usr_fraccion_datos: string;
    usr_rango_datos: string;
    ges_meta: string; 
    ges_rol: string;     
    usr_img_url: string; 
}

export interface EditUsuarioI {
    idusuario: number;
    valor: string;
    tipo: number;
  }