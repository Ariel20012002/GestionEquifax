import { Injectable } from '@angular/core';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root',
})
export class Alertas {
  MensajePersonalizado(titulo: string, mensaje: string,icono: number) {
    Swal.fire({
        title: titulo,
        text: mensaje,
        icon: icono == 0?'info':icono == 1?'success':icono == 2?'warning':icono == 3?'question':'error',
        confirmButtonColor: "var(--color-terciario)",
        confirmButtonText: "OK"
      });
  }
  ErrorAlRecuperarElementos() {
    Swal.fire({
      title: '¡Oops....!',
      text: '¡Error al intentar recuperar la información!',
      icon: 'error',
      confirmButtonColor: 'var(--color-terciario)',
      confirmButtonText: 'OK',
    });
  }
  ErrorAlRecuperarElementosError(cod:string,error:string) {
    Swal.fire({
      title: 'Error "'+cod+'"',
      text: error,
      icon: 'error',
      confirmButtonColor: 'var(--color-terciario)',
      confirmButtonText: 'OK',
    });
  }
  ErrorEnLaOperacion() {
    Swal.fire({
      title: '¡Error inesperado!',
      text: '¡Error al intentar realizar una acción dentro del formulario!',
      icon: 'error',
      confirmButtonColor: 'var(--color-terciario)',
      confirmButtonText: 'OK',
    });
  }

  ErrorEnLaPeticion(mensaje: string) {
    Swal.fire({
        title: "¡Error inesperado!",
        text: mensaje,
        icon: "error",
        confirmButtonColor: "var(--color-terciario)",
        confirmButtonText: "OK"
      });
  }


  NoSeRegistranCambios() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'info',
      title: 'Sin Cambios',
    });
  }

  NoExistenDatos() {
    Swal.fire('Informacion', 'No Existen Datos', 'warning');
  }

  ContratoGenerado() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'success',
      title: 'Contrato Generado',
    });
  }

  RegistroAgregado() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'success',
      title: 'Registro Agregado',
    });
  }
  RegistroActualizado() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'success',
      title: 'Registro Actualizado',
    });
  }
  EliminarRegistroTipo(elemento:string): Promise<boolean> {
    return Swal.fire({
      title: '¿Está seguro de eliminar el registro?',
      text: elemento,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#32c2de',
      cancelButtonColor: '#f33734',
    }).then((result) => {
      if (result.isConfirmed) {
        return true;
      } else {
        return false;
      }
    });
  }
  EliminarRegistro(): Promise<boolean> {
    return Swal.fire({
      title: '¿Está seguro de eliminar el registro?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#32c2de',
      cancelButtonColor: '#f33734',
    }).then((result) => {
      if (result.isConfirmed) {
        return true;
      } else {
        return false;
      }
    });
  }
  RegistroEliminado() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'error',
      title: 'Registro Eliminado',
    });
  }
  ContratoEliminado() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'error',
      title: 'Contrato Eliminado',
    });
  }
  PeticionModificada() {
    Swal.fire(
      'Oops....!',
      'La petición ha sido modificada en algún punto',
      'error'
    );
  }

  AlertaValidacion(mensaje:string): Promise<boolean> {
    return Swal.fire({
      title: mensaje,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#32c2de',
      cancelButtonColor: '#f33734',
    }).then((result) => {
      if (result.isConfirmed) {
        return true;
      } else {
        return false;
      }
    });
  }
  AlertaProcesadosBien(mensaje:string): Promise<boolean> {
    return Swal.fire({
      title: mensaje,
      icon: 'success',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#32c2de',
    }).then((result) => {
      if (result.isConfirmed) {
        return true;
      } else {
        return false;
      }
    });
  }
  AlertaProcesadosMal(mensaje:string): Promise<boolean> {
    return Swal.fire({
      title: mensaje,
      icon: 'error',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      confirmButtonColor: '#f33734',
    }).then((result) => {
      if (result.isConfirmed) {
        return true;
      } else {
        return false;
      }
    });
  }
  AlertaValidacionOk(mensaje:string) {
    Swal.fire({
      title: mensaje,
      icon: 'warning',
      confirmButtonColor: '#32c2de',
    });
  }


  // ////////////////////////////////// MENSAJES DE CONFIRMACION ///////////////////////////////////////////////////////////
  ExitoEnLaPeticion(mensaje: string) {
    Swal.fire({
        title: "¡Éxito!",
        text: mensaje,
        icon: "success",
        confirmButtonColor: "var(--color-terciario)",
        confirmButtonText: "OK"
      });
  }

  // ////////////////////////////////// MENSAJES DE CONFIRMACION ///////////////////////////////////////////////////////////
  MensajeConfirmacion(titulo:string,texto:string): Promise<boolean> {
    return Swal.fire({
      title: titulo,
      text: texto,
      icon: 'warning',
      showCloseButton:true,
      showCancelButton: false,
      confirmButtonText: 'Aceptar',
      // cancelButtonText: 'Cancelar',
      confirmButtonColor: '#32c2de',
      // cancelButtonColor: '#f33734',
    }).then((result) => {
      if (result.isConfirmed) {
        return true;
      } else {
        return false;
      }
    });
  }

  // ////////////////////////////////// MENSAJES DE NOTIFICACION ///////////////////////////////////////////////////////////
  MensajeSuperiorDerechaSuccess(mensaje:string) {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'success',
      title: mensaje,
    });
  }
  // ////////////////////////////////// MENSAJES DE NOTIFICACION ///////////////////////////////////////////////////////////
  NotificacionEnviada() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'success',
      title: 'Notificación enviada',
    });
  }
  // ////////////////////////////////// MENSAJES DE ALERTA ///////////////////////////////////////////////////////////
  AlertaEnLaPeticion(mensaje: string) {
    Swal.fire({
        title: "¡Alerta!",
        text: mensaje,
        icon: "warning",
        confirmButtonColor: "var(--color-terciario)",
        confirmButtonText: "OK"
      });
  }
  // ////////////////////////////////// MENSAJES DE VERIFICACION ///////////////////////////////////////////////////////////
  PagoVerificado() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1500,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

      alerta.fire({
        icon: 'success',
        title: 'Pago Verificado',
      });
    }

  // ////////////////////////////////// ALERTAS DE SESION ///////////////////////////////////////////////////////////
  AlertaDeSesion() {
    Swal.fire({
      icon: 'error',
      title: 'Sesión fallida',
      text: '¡No se encontraron los valores de sesión!',
    });
  }
  AccesoDenegado() {
    Swal.fire({
       icon: 'warning',
       title: 'Acceso denegado',
      //  text: 'No se encontraron los valores de sesión!',
     });
   }

  ///////////////////////////////////////////// MODALES TOP END CON TIME ///////////////////////////////////////////////////////////////////////
  SuccessTop_End(mensaje: string) {
    Swal.fire({
      position: 'top-end',
      icon: 'success',
      title: mensaje,
      showConfirmButton: false,
      timer: 1500,
    });
  }

  // ////////////////////////////////// MODAL CENTRADO SIN TIME   ///////////////////////////////////////////////////////////
  ErrorInesperado(mensaje: string) {
    Swal.fire({
        title: "¡Error inesperado!",
        text: mensaje,
        icon: "error",
        confirmButtonColor: "var(--color-terciario)",
        confirmButtonText: "OK"
      });
  }

  // ////////////////////////////////// MODAL CENTRADO SIN TIME   ///////////////////////////////////////////////////////////
  AlertaConfirmacion(titulo:string,mensaje:string): Promise<boolean> {
    return Swal.fire({
      title: titulo,
      text: mensaje+' '+titulo.toLowerCase()+'?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Aceptar',
      cancelButtonText: 'Cancelar',
      confirmButtonColor: '#32c2de',
      cancelButtonColor: '#f33734',
    }).then((result) => {
      if (result.isConfirmed) {
        return true;
      } else {
        return false;
      }
    });
  }

  //////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////
  ArchivoCargado() {
    const alerta = Swal.mixin({
      toast: true,
      position: 'top-end',
      showConfirmButton: false,
      timer: 1800,
      timerProgressBar: true,
      didOpen: (toast) => {
        toast.addEventListener('mouseenter', Swal.stopTimer);
        toast.addEventListener('mouseleave', Swal.resumeTimer);
      },
    });

    alerta.fire({
      icon: 'success',
      title: 'Archivo Cargado',
    });
  }
}
